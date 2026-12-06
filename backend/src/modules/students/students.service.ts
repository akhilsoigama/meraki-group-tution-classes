import { eq, ne, ilike, or, and, inArray, sql } from "drizzle-orm";
import bcrypt from "bcrypt";
import { db } from "../../plugins/db.js";
import { usersTable, studentsTable, attendanceTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { brevoService } from "../../core/brevo.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import {
  CreateStudentDTO,
  UpdateStudentDTO,
  PromotionHistoryEntry,
  BulkPromoteStudentsDTO,
  BulkPromoteResult,
} from "@meraki/shared";

export class StudentsService {
  async listStudents(params?: { batch?: string; search?: string }) {
    const { batch, search } = params || {};
    const fetchStudents = async () => {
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
              promotionHistory: studentsTable.promotionHistory,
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
    };

    // Avoid polluting cache with unbounded arbitrary search queries
    if (search && search.trim().length > 0) {
      return await fetchStudents();
    }

    const cacheKey = `coaching:students:list:${batch || "all"}`;
    return await cacheManager.getOrSet(cacheKey, fetchStudents, 180);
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
              promotionHistory: studentsTable.promotionHistory,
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

    // Store uploaded photo on disk inside uploads/students/ instead of raw base64 in DB
    const savedPhotoUrl = (dto as any).photoUrl
      ? await saveBase64File((dto as any).photoUrl, "students", "student")
      : null;

    // Atomically insert User and Student records inside a transaction
    const { newUser, newStudent } = await db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(usersTable)
        .values({
          name,
          phone,
          password: hashedPassword,
          role: "STUDENT",
          photoUrl: savedPhotoUrl,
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
          photoUrl: savedPhotoUrl,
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
    appLogger.info(`Enrolled student ${name} (Roll ${rollNo}) with ID ${newStudent.id}`);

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

    let resolvedPhotoUrl: string | null | undefined = undefined;
    if ((dto as any).photoUrl !== undefined) {
      const incomingPhoto = (dto as any).photoUrl;
      if (!incomingPhoto) {
        if ((student as any).photoUrl) {
          deletePhysicalFile((student as any).photoUrl);
        }
        resolvedPhotoUrl = null;
      } else if (typeof incomingPhoto === "string" && incomingPhoto.startsWith("data:")) {
        if ((student as any).photoUrl) {
          deletePhysicalFile((student as any).photoUrl);
        }
        resolvedPhotoUrl = await saveBase64File(incomingPhoto, "students", "student");
      } else {
        resolvedPhotoUrl = incomingPhoto;
      }
    }

    // Update usersTable if name, phone, or photo changed
    const userUpdates: Record<string, any> = {};
    if (dto.name) userUpdates.name = dto.name;
    if (dto.phone) userUpdates.phone = dto.phone;
    if (resolvedPhotoUrl !== undefined) userUpdates.photoUrl = resolvedPhotoUrl;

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
    if (resolvedPhotoUrl !== undefined) studentUpdates.photoUrl = resolvedPhotoUrl;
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
      ...(resolvedPhotoUrl !== undefined ? { photoUrl: resolvedPhotoUrl } : {}),
      ...((dto as any).previousMarks !== undefined ? { previousMarks: (dto as any).previousMarks || null } : {}),
      ...((dto as any).dateOfAdmission !== undefined ? { dateOfAdmission: (dto as any).dateOfAdmission || null } : {}),
      ...(dto.paymentPlan !== undefined ? { paymentPlan: dto.paymentPlan } : {}),
      ...(dto.feeDueDay !== undefined ? { feeDueDay: Math.min(Math.max(Number(dto.feeDueDay) || 5, 1), 28) } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    };
  }

  async promoteStudent(
    id: number,
    dto: {
      targetStandard: "9th" | "10th" | "11th" | "12th" | "ALUMNI";
      targetBatch: string;
      newRollNo?: string;
      newCourseFee?: number | string;
      previousMarks?: string;
      remarks?: string;
    }
  ) {
    const student = await this.getStudentById(id);
    if (!student) {
      throw new Error(`Student with ID ${id} not found`);
    }

    const existingHistory: PromotionHistoryEntry[] = Array.isArray((student as any).promotionHistory)
      ? ((student as any).promotionHistory as PromotionHistoryEntry[])
      : [];

    if (dto.targetStandard === "ALUMNI") {
      const nextMarks = dto.previousMarks?.trim() || student.previousMarks || "Graduated / Alumni";
      const historyEntry: PromotionHistoryEntry = {
        fromBatch: student.batch,
        fromRollNo: student.rollNo,
        toBatch: "ALUMNI",
        toRollNo: student.rollNo,
        previousMarks: nextMarks,
        remarks: dto.remarks?.trim() || undefined,
        promotedAt: new Date().toISOString(),
      };
      const nextHistory = [historyEntry, ...existingHistory];

      // Mark student as ALUMNI / COMPLETED
      await db
        .update(studentsTable)
        .set({
          status: "INACTIVE",
          previousMarks: nextMarks,
          promotionHistory: nextHistory,
        })
        .where(eq(studentsTable.id, id));

      await cacheManager.delPrefix("coaching:students");
      await cacheManager.delPrefix("coaching:attendance");
      appLogger.info(
        `Student ${student.name} (ID: ${id}) marked as ALUMNI / Graduated${dto.remarks ? ` (${dto.remarks})` : ""}`
      );

      return {
        ...student,
        status: "INACTIVE" as const,
        previousMarks: nextMarks,
        promotionHistory: nextHistory,
      };
    }

    // Format target batch: e.g. "10th (Batch A)"
    const cleanCycle = dto.targetBatch.includes("Batch B") ? "Batch B" : "Batch A";
    const newFormattedBatch = `${dto.targetStandard} (${cleanCycle})`;
    const targetRoll = (dto.newRollNo && dto.newRollNo.trim()) || student.rollNo;

    // Check roll number collision in the target batch
    const collision = await db
      .select({ id: studentsTable.id, name: usersTable.name })
      .from(studentsTable)
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
      .where(
        and(
          eq(studentsTable.rollNo, targetRoll),
          eq(studentsTable.batch, newFormattedBatch),
          eq(studentsTable.status, "ACTIVE"),
          ne(studentsTable.id, id)
        )
      )
      .limit(1);

    if (collision && collision.length > 0) {
      throw new Error(
        `Roll ${targetRoll} is already assigned to active student '${collision[0].name}' in ${newFormattedBatch}. Please choose a different roll number.`
      );
    }

    const historyEntry: PromotionHistoryEntry = {
      fromBatch: student.batch,
      fromRollNo: student.rollNo,
      toBatch: newFormattedBatch,
      toRollNo: targetRoll,
      previousMarks: dto.previousMarks?.trim() || undefined,
      remarks: dto.remarks?.trim() || undefined,
      promotedAt: new Date().toISOString(),
    };
    const nextHistory = [historyEntry, ...existingHistory];

    const updates: Record<string, any> = {
      batch: newFormattedBatch,
      rollNo: targetRoll,
      status: "ACTIVE",
      promotionHistory: nextHistory,
    };

    if (dto.previousMarks && dto.previousMarks.trim()) {
      updates.previousMarks = dto.previousMarks.trim();
    }

    if (dto.newCourseFee) {
      updates.totalCourseFee = String(dto.newCourseFee);
    }

    await db.update(studentsTable).set(updates).where(eq(studentsTable.id, id));

    // Clear caches
    await cacheManager.delPrefix("coaching:students");
    await cacheManager.delPrefix("coaching:attendance");
    appLogger.info(
      `Promoted student ${student.name} (ID: ${id}) from ${student.batch} to ${newFormattedBatch} (Roll ${targetRoll})${dto.remarks ? ` — ${dto.remarks}` : ""}`
    );

    return {
      ...student,
      batch: newFormattedBatch,
      rollNo: targetRoll,
      status: "ACTIVE" as const,
      promotionHistory: nextHistory,
      ...(updates.previousMarks ? { previousMarks: updates.previousMarks } : {}),
      ...(updates.totalCourseFee ? { totalCourseFee: updates.totalCourseFee } : {}),
    };
  }

  async promoteStudentsBulk(dto: BulkPromoteStudentsDTO): Promise<BulkPromoteResult> {
    if (dto.sourceStandard === dto.targetStandard) {
      throw new Error("Source and target standards cannot be the same.");
    }

    const uniqueIds = Array.from(new Set(dto.studentIds.map(Number).filter((n) => n > 0)));
    if (uniqueIds.length === 0) {
      throw new Error("Select at least one active student to promote.");
    }

    const selectedRows = await db
      .select({
        id: studentsTable.id,
        name: usersTable.name,
        rollNo: studentsTable.rollNo,
        batch: studentsTable.batch,
        status: studentsTable.status,
        previousMarks: studentsTable.previousMarks,
        promotionHistory: studentsTable.promotionHistory,
      })
      .from(studentsTable)
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
      .where(inArray(studentsTable.id, uniqueIds));

    const eligibleRows = selectedRows.filter((row) => {
      const isSourceMatch = String(row.batch || "").toLowerCase().includes(dto.sourceStandard.toLowerCase());
      const isActive = String(row.status || "ACTIVE").toUpperCase() === "ACTIVE";
      return isSourceMatch && isActive;
    });

    if (eligibleRows.length === 0) {
      throw new Error(`No active students found in Class ${dto.sourceStandard} for bulk promotion.`);
    }

    const promotedAt = new Date().toISOString();
    const remarkText =
      dto.remarks?.trim() ||
      (dto.targetStandard === "ALUMNI"
        ? `Graduated from Class ${dto.sourceStandard}`
        : `Bulk promoted from Class ${dto.sourceStandard} to Class ${dto.targetStandard}`);

    if (dto.targetStandard !== "ALUMNI") {
      // Check internal roll collisions & existing active target batch collisions
      const plannedByBatch = new Map<string, Set<string>>();
      for (const row of eligibleRows) {
        const cycle =
          dto.targetBatchMode === "KEEP"
            ? String(row.batch || "").includes("Batch B")
              ? "Batch B"
              : "Batch A"
            : dto.targetBatchMode;
        const targetBatch = `${dto.targetStandard} (${cycle})`;
        const rollKey = String(row.rollNo || "").trim().toLowerCase();

        if (!plannedByBatch.has(targetBatch)) plannedByBatch.set(targetBatch, new Set());
        const seen = plannedByBatch.get(targetBatch)!;
        if (seen.has(rollKey)) {
          throw new Error(
            `Duplicate Roll ${row.rollNo} within selected students moving into ${targetBatch}. Promote batches separately or update roll numbers first.`
          );
        }
        seen.add(rollKey);
      }

      const targetBatches = Array.from(plannedByBatch.keys());
      const existingTargetActive = await db
        .select({
          id: studentsTable.id,
          name: usersTable.name,
          rollNo: studentsTable.rollNo,
          batch: studentsTable.batch,
        })
        .from(studentsTable)
        .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
        .where(and(inArray(studentsTable.batch, targetBatches), eq(studentsTable.status, "ACTIVE")));

      const promotingIdSet = new Set(eligibleRows.map((r) => r.id));
      for (const existing of existingTargetActive) {
        if (promotingIdSet.has(existing.id)) continue;
        const rollSet = plannedByBatch.get(existing.batch);
        if (rollSet && rollSet.has(String(existing.rollNo || "").trim().toLowerCase())) {
          throw new Error(
            `Roll ${existing.rollNo} is already assigned to '${existing.name}' in ${existing.batch}. Promote Class ${dto.targetStandard} first before promoting Class ${dto.sourceStandard}.`
          );
        }
      }
    }

    await db.transaction(async (tx) => {
      for (const row of eligibleRows) {
        const existingHistory: PromotionHistoryEntry[] = Array.isArray(row.promotionHistory)
          ? (row.promotionHistory as PromotionHistoryEntry[])
          : [];

        if (dto.targetStandard === "ALUMNI") {
          const historyEntry: PromotionHistoryEntry = {
            fromBatch: row.batch,
            fromRollNo: row.rollNo,
            toBatch: "ALUMNI",
            toRollNo: row.rollNo,
            previousMarks: row.previousMarks || "Graduated / Alumni",
            remarks: remarkText,
            promotedAt,
          };
          await tx
            .update(studentsTable)
            .set({
              status: "INACTIVE",
              previousMarks: row.previousMarks || "Graduated / Alumni",
              promotionHistory: [historyEntry, ...existingHistory],
            })
            .where(eq(studentsTable.id, row.id));
        } else {
          const cycle =
            dto.targetBatchMode === "KEEP"
              ? String(row.batch || "").includes("Batch B")
                ? "Batch B"
                : "Batch A"
              : dto.targetBatchMode;
          const nextBatch = `${dto.targetStandard} (${cycle})`;
          const historyEntry: PromotionHistoryEntry = {
            fromBatch: row.batch,
            fromRollNo: row.rollNo,
            toBatch: nextBatch,
            toRollNo: row.rollNo,
            remarks: remarkText,
            promotedAt,
          };
          await tx
            .update(studentsTable)
            .set({
              batch: nextBatch,
              status: "ACTIVE",
              promotionHistory: [historyEntry, ...existingHistory],
            })
            .where(eq(studentsTable.id, row.id));
        }
      }
    });

    await cacheManager.delPrefix("coaching:students");
    await cacheManager.delPrefix("coaching:attendance");
    await cacheManager.delPrefix("coaching:fees");

    const promotedIds = eligibleRows.map((r) => r.id);
    appLogger.info(
      `[BulkPromote] Promoted ${promotedIds.length} students from ${dto.sourceStandard} to ${dto.targetStandard}`
    );

    return {
      promotedCount: promotedIds.length,
      sourceStandard: dto.sourceStandard,
      targetStandard: dto.targetStandard,
      studentIds: promotedIds,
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
