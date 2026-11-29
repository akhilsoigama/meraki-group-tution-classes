import { eq, ne, ilike, or, and, inArray, sql } from "drizzle-orm";
import bcrypt from "bcrypt";
import { db } from "../../plugins/db.js";
import { usersTable, studentsTable, attendanceTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { brevoService } from "../../core/brevo.js";
import { CreateStudentDTO, UpdateStudentDTO } from "@meraki/shared";

export class StudentsService {
  async listStudents(params?: { batch?: string; search?: string }) {
    const { batch, search } = params || {};
    const cacheKey = `coaching:students:list:${batch || "all"}:${search || "none"}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const dbConditions = [];
          if (batch && batch.toLowerCase() !== "all") {
            dbConditions.push(ilike(studentsTable.batch, `%${batch}%`));
          }
          if (search) {
            const q = `%${search}%`;
            dbConditions.push(
              or(
                ilike(usersTable.name, q),
                ilike(studentsTable.rollNo, q),
                ilike(usersTable.phone, q)
              )
            );
          }

          const query = db
            .select({
              id: studentsTable.id,
              userId: studentsTable.userId,
              name: usersTable.name,
              phone: usersTable.phone,
              rollNo: studentsTable.rollNo,
              batch: studentsTable.batch,
              email: studentsTable.email,
              schoolName: studentsTable.schoolName,
              dob: studentsTable.dob,
              parentPhone: studentsTable.parentPhone,
              address: studentsTable.address,
              pincode: studentsTable.pincode,
              photoUrl: studentsTable.photoUrl,
              previousMarks: studentsTable.previousMarks,
              dateOfAdmission: studentsTable.dateOfAdmission,
              paymentPlan: studentsTable.paymentPlan,
              totalCourseFee: studentsTable.totalCourseFee,
              feeDueDay: studentsTable.feeDueDay,
              status: studentsTable.status,
              createdAt: studentsTable.createdAt,
            })
            .from(studentsTable)
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id));

          const results =
            dbConditions.length > 0
              ? await query.where(and(...dbConditions))
              : await query;

          if (!results || results.length === 0) return [];

          // Compute real attendance stats using SQL aggregate strictly starting from student's admission date
          const attendanceStatsMap = new Map<number, { total: number; present: number; late: number }>();
          try {
            const studentIds = results.map((s) => s.id);
            if (studentIds.length > 0) {
              const aggRows = await db
                .select({
                  studentId: attendanceTable.studentId,
                  total: sql<number>`count(*)::int`,
                  present: sql<number>`count(case when ${attendanceTable.status} = 'PRESENT' then 1 end)::int`,
                  late: sql<number>`count(case when ${attendanceTable.status} = 'LATE' then 1 end)::int`,
                })
                .from(attendanceTable)
                .innerJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
                .where(
                  and(
                    inArray(attendanceTable.studentId, studentIds),
                    sql`${attendanceTable.date} >= DATE(${studentsTable.createdAt})`
                  )
                )
                .groupBy(attendanceTable.studentId);

              for (const row of aggRows) {
                attendanceStatsMap.set(row.studentId, {
                  total: Number(row.total),
                  present: Number(row.present),
                  late: Number(row.late),
                });
              }
            }
          } catch (attErr) {
            appLogger.warn("Failed to load attendance summary in students list", attErr);
          }

          const enriched = results.map((s) => {
            const stats = attendanceStatsMap.get(s.id);
            const attendancePct =
              stats && stats.total > 0
                ? Math.round(((stats.present + stats.late * 0.5) / stats.total) * 100)
                : 100;
            return {
              ...s,
              attendancePct,
              attendanceTotal: stats?.total || 0,
              attendancePresent: stats?.present || 0,
            };
          });

          return enriched;
        } catch (err) {
          appLogger.error("StudentsService.listStudents error", err);
          return [];
        }
      },
      180 // 3 minutes TTL in Redis
    );
  }

  async getStudentById(id: number) {
    const cacheKey = `coaching:students:${id}`;
    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const rows = await db
            .select({
              id: studentsTable.id,
              userId: studentsTable.userId,
              name: usersTable.name,
              phone: usersTable.phone,
              rollNo: studentsTable.rollNo,
              batch: studentsTable.batch,
              email: studentsTable.email,
              schoolName: studentsTable.schoolName,
              dob: studentsTable.dob,
              parentPhone: studentsTable.parentPhone,
              address: studentsTable.address,
              pincode: studentsTable.pincode,
              photoUrl: studentsTable.photoUrl,
              previousMarks: studentsTable.previousMarks,
              dateOfAdmission: studentsTable.dateOfAdmission,
              paymentPlan: studentsTable.paymentPlan,
              totalCourseFee: studentsTable.totalCourseFee,
              feeDueDay: studentsTable.feeDueDay,
              status: studentsTable.status,
              createdAt: studentsTable.createdAt,
            })
            .from(studentsTable)
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
            .where(eq(studentsTable.id, id))
            .limit(1);

          return rows && rows.length > 0 ? rows[0] : null;
        } catch (err) {
          appLogger.error(`StudentsService.getStudentById(${id}) error`, err);
          return null;
        }
      },
      300
    );
  }

  async createStudent(dto: CreateStudentDTO) {
    const {
      name,
      phone,
      email,
      rollNo,
      batch,
      schoolName,
      parentPhone,
      address,
      dob,
      paymentPlan,
      totalCourseFee,
      feeDueDay,
    } = dto;

    // Check duplicate phone
    const existingUser = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.phone, phone))
      .limit(1);

    if (existingUser && existingUser.length > 0) {
      throw new Error(`Phone number ${phone} is already registered with another user`);
    }

    // Check duplicate roll number ONLY within the same Batch among ACTIVE students
    const existingRoll = await db
      .select({ id: studentsTable.id, name: usersTable.name })
      .from(studentsTable)
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
      .where(
        and(
          eq(studentsTable.rollNo, rollNo),
          eq(studentsTable.batch, batch),
          eq(studentsTable.status, "ACTIVE")
        )
      )
      .limit(1);

    if (existingRoll && existingRoll.length > 0) {
      throw new Error(`Roll number ${rollNo} is already assigned to active student '${existingRoll[0].name}' in ${batch}`);
    }

    // Hash default initial password
    const hashedPassword = await bcrypt.hash("Student@123", 10);
    const dueDay = Math.min(Math.max(Number(feeDueDay) || 5, 1), 28);

    // Atomically insert User and Student records inside a transaction
    const { newUser, newStudent } = await db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(usersTable)
        .values({
          name,
          phone,
          password: hashedPassword,
          role: "STUDENT",
        })
        .returning();

      const [newStudent] = await tx
        .insert(studentsTable)
        .values({
          userId: newUser.id,
          rollNo,
          batch,
          email: email || null,
          schoolName,
          parentPhone,
          address,
          pincode: (dto as any).pincode || null,
          photoUrl: (dto as any).photoUrl || null,
          previousMarks: (dto as any).previousMarks || null,
          dateOfAdmission: (dto as any).dateOfAdmission || null,
          dob: dob || null,
          paymentPlan: paymentPlan || "1_MONTH",
          totalCourseFee: String(totalCourseFee || "10800"),
          feeDueDay: dueDay,
          status: (dto as any).status || "ACTIVE",
        })
        .returning();

      return { newUser, newStudent };
    });

    // Invalidate caches
    await cacheManager.delPrefix("coaching:students");
    await cacheManager.delPrefix("coaching:attendance");
    appLogger.info(`Enrolled student ${name} (Roll #${rollNo}) with ID ${newStudent.id}`);

    // Asynchronously trigger Brevo welcome credentials email if email is provided
    if (email) {
      brevoService
        .sendStudentCredentialsEmail({
          studentName: name,
          email,
          rollNo,
          phone,
          initialPassword: "Student@123",
          batch,
        })
        .catch((err) => appLogger.error("Failed to trigger Brevo welcome email", err));
    }

    return {
      id: newStudent.id,
      userId: newUser.id,
      name,
      phone,
      email: email || null,
      rollNo,
      batch,
      schoolName,
      parentPhone,
      dob,
      paymentPlan,
      feeDueDay: dueDay,
    };
  }

  async updateStudent(id: number, dto: UpdateStudentDTO) {
    const student = await this.getStudentById(id);
    if (!student) {
      throw new Error(`Student with ID ${id} not found`);
    }

    // Check roll number uniqueness ONLY if roll, batch, or status actually changed to ACTIVE
    const targetRoll = dto.rollNo || student.rollNo;
    const targetBatch = dto.batch || student.batch;
    const targetStatus = (dto as any).status || student.status || "ACTIVE";

    const isRollChanged = Boolean(dto.rollNo && dto.rollNo !== student.rollNo);
    const isBatchChanged = Boolean(dto.batch && dto.batch !== student.batch);
    const isReactivated = Boolean((dto as any).status === "ACTIVE" && student.status !== "ACTIVE");

    if ((isRollChanged || isBatchChanged || isReactivated) && targetStatus === "ACTIVE") {
      const existingRoll = await db
        .select({ id: studentsTable.id, name: usersTable.name })
        .from(studentsTable)
        .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
        .where(
          and(
            eq(studentsTable.rollNo, targetRoll),
            eq(studentsTable.batch, targetBatch),
            eq(studentsTable.status, "ACTIVE"),
            ne(studentsTable.id, id)
          )
        )
        .limit(1);

      if (existingRoll && existingRoll.length > 0) {
        throw new Error(
          `Roll number ${targetRoll} is already assigned to active student '${existingRoll[0].name}' in ${targetBatch}`
        );
      }
    }

    // Check phone uniqueness if updated
    if (dto.phone && dto.phone !== student.phone) {
      const existingPhone = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.phone, dto.phone))
        .limit(1);

      if (existingPhone && existingPhone.length > 0 && existingPhone[0].id !== student.userId) {
        throw new Error(`Phone number ${dto.phone} is already registered with another student`);
      }
    }

    // Update usersTable if name or phone changed
    const userUpdates: Record<string, any> = {};
    if (dto.name) userUpdates.name = dto.name;
    if (dto.phone) userUpdates.phone = dto.phone;

    if (Object.keys(userUpdates).length > 0) {
      await db.update(usersTable).set(userUpdates).where(eq(usersTable.id, student.userId));
    }

    // Update studentsTable
    const studentUpdates: Record<string, any> = {};
    if (dto.rollNo) studentUpdates.rollNo = dto.rollNo;
    if (dto.batch) studentUpdates.batch = dto.batch;
    if (dto.email !== undefined) studentUpdates.email = dto.email || null;
    if (dto.schoolName !== undefined) studentUpdates.schoolName = dto.schoolName;
    if (dto.parentPhone !== undefined) studentUpdates.parentPhone = dto.parentPhone;
    if (dto.dob !== undefined) studentUpdates.dob = dto.dob || null;
    if (dto.address !== undefined) studentUpdates.address = dto.address || null;
    if ((dto as any).pincode !== undefined) studentUpdates.pincode = (dto as any).pincode || null;
    if ((dto as any).photoUrl !== undefined) studentUpdates.photoUrl = (dto as any).photoUrl || null;
    if ((dto as any).previousMarks !== undefined) studentUpdates.previousMarks = (dto as any).previousMarks || null;
    if ((dto as any).dateOfAdmission !== undefined) studentUpdates.dateOfAdmission = (dto as any).dateOfAdmission || null;
    if (dto.paymentPlan !== undefined) studentUpdates.paymentPlan = dto.paymentPlan;
    if (dto.feeDueDay !== undefined) {
      studentUpdates.feeDueDay = Math.min(Math.max(Number(dto.feeDueDay) || 5, 1), 28);
    }
    if (dto.status !== undefined) studentUpdates.status = dto.status;

    if (Object.keys(studentUpdates).length > 0) {
      await db.update(studentsTable).set(studentUpdates).where(eq(studentsTable.id, id));
    }

    await cacheManager.delPrefix("coaching:students");
    await cacheManager.delPrefix("coaching:attendance");
    appLogger.info(`Updated student ID ${id} profile successfully`);

    // Fast-path: return immediately merged data to avoid extra cold join roundtrips
    return {
      ...student,
      ...(dto.name ? { name: dto.name } : {}),
      ...(dto.phone ? { phone: dto.phone } : {}),
      ...(dto.rollNo ? { rollNo: dto.rollNo } : {}),
      ...(dto.batch ? { batch: dto.batch } : {}),
      ...(dto.email !== undefined ? { email: dto.email || null } : {}),
      ...(dto.schoolName !== undefined ? { schoolName: dto.schoolName } : {}),
      ...(dto.parentPhone !== undefined ? { parentPhone: dto.parentPhone } : {}),
      ...(dto.dob !== undefined ? { dob: dto.dob || null } : {}),
      ...(dto.address !== undefined ? { address: dto.address || null } : {}),
      ...((dto as any).pincode !== undefined ? { pincode: (dto as any).pincode || null } : {}),
      ...((dto as any).photoUrl !== undefined ? { photoUrl: (dto as any).photoUrl || null } : {}),
      ...((dto as any).previousMarks !== undefined ? { previousMarks: (dto as any).previousMarks || null } : {}),
      ...((dto as any).dateOfAdmission !== undefined ? { dateOfAdmission: (dto as any).dateOfAdmission || null } : {}),
      ...(dto.paymentPlan !== undefined ? { paymentPlan: dto.paymentPlan } : {}),
      ...(dto.feeDueDay !== undefined ? { feeDueDay: Math.min(Math.max(Number(dto.feeDueDay) || 5, 1), 28) } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    };
  }

  async deleteStudent(id: number) {
    const student = await this.getStudentById(id);
    if (!student) {
      throw new Error(`Student with ID ${id} not found`);
    }

    // Soft-removal: Never delete attendance, marks, or fee history! Mark status as INACTIVE
    await db
      .update(studentsTable)
      .set({ status: "INACTIVE" })
      .where(eq(studentsTable.id, id));

    await cacheManager.delPrefix("coaching:students");
    await cacheManager.delPrefix("coaching:attendance");
    appLogger.info(`Soft-removed student ID ${id} (marked INACTIVE, historical records 100% preserved)`);

    return { success: true };
  }
}

export const studentsService = new StudentsService();
