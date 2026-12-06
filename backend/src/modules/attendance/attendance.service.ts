import { eq, and, or, inArray, ilike, gte, sql } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { attendanceTable, studentsTable, usersTable, announcementsTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { RecordBulkAttendanceDTO, StandardOverviewItem, AttendanceSessionSummaryItem } from "@meraki/shared";

function getTodayDate(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export class AttendanceService {
  async getStandardsOverview(): Promise<StandardOverviewItem[]> {
    const today = getTodayDate();
    const cacheKey = `coaching:attendance:standards_overview:${today}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const standards = ["9th", "10th", "11th", "12th"];
          const isSunday = new Date().getDay() === 0;
          let isHoliday = isSunday;
          let holidayReason = isSunday ? "Sunday — Weekly Off" : undefined;

          // Check if today has a designated holiday announcement
          try {
            const holidayRows = await db
              .select({ title: announcementsTable.title, message: announcementsTable.message })
              .from(announcementsTable)
              .where(eq(announcementsTable.type, "HOLIDAY"))
              .limit(5);

            if (holidayRows && holidayRows.length > 0) {
              const matchingHoliday = holidayRows.find((h) => {
                const combined = `${h.title} ${h.message || ""}`.toLowerCase();
                return combined.includes(today.toLowerCase());
              });
              if (matchingHoliday) {
                isHoliday = true;
                holidayReason = matchingHoliday.title;
              }
            }
          } catch {}

          // Query distinct active student count per standard
          const stdCounts = await Promise.all(
            standards.map(async (std) => {
              const [res] = await db
                .select({
                  count: sql<number>`count(distinct ${studentsTable.id})::int`,
                })
                .from(studentsTable)
                .where(
                  and(
                    eq(studentsTable.status, "ACTIVE"),
                    ilike(studentsTable.batch, `%${std}%`)
                  )
                );
              return { standard: std, count: Number(res?.count || 0) };
            })
          );
          const studentCountsMap = new Map(stdCounts.map((s) => [s.standard, s.count]));

          // Today's attendance grouped by frozen session batch
          const todayAttendance = await db
            .select({
              batch: sql<string>`coalesce(${attendanceTable.batch}, ${studentsTable.batch})`,
              totalMarked: sql<number>`count(${attendanceTable.id})::int`,
              presentCount: sql<number>`count(case when ${attendanceTable.status} = 'PRESENT' then 1 end)::int`,
              absentCount: sql<number>`count(case when ${attendanceTable.status} = 'ABSENT' then 1 end)::int`,
            })
            .from(attendanceTable)
            .innerJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
            .where(eq(attendanceTable.date, today))
            .groupBy(sql`coalesce(${attendanceTable.batch}, ${studentsTable.batch})`);

          return standards.map((std) => {
            const enrolled = studentCountsMap.get(std) || 0;

            const markedRows = todayAttendance.filter(
              (ta) => ta.batch && ta.batch.toLowerCase().includes(std.toLowerCase())
            );
            const totalMarked = markedRows.reduce((sum, curr) => sum + Number(curr.totalMarked || 0), 0);
            const present = markedRows.reduce((sum, curr) => sum + Number(curr.presentCount || 0), 0);
            const absent = markedRows.reduce((sum, curr) => sum + Number(curr.absentCount || 0), 0);
            const isMarked = totalMarked > 0;
            const rate = totalMarked > 0 ? Math.round((present / totalMarked) * 100) : 0;

            return {
              standard: std,
              label: `Class ${std}`,
              enrolledCount: enrolled,
              todayMarked: isMarked,
              todayPresent: present,
              todayAbsent: absent,
              todayRate: `${rate}%`,
              isHoliday,
              holidayReason,
            };
          });
        } catch (err) {
          appLogger.error("AttendanceService.getStandardsOverview error", err);
          return [];
        }
      },
      60
    );
  }

  async getSessionsSummary(params?: { standard?: string; batch?: string }): Promise<AttendanceSessionSummaryItem[]> {
    const standard = params?.standard || "ALL";
    const batch = params?.batch || "ALL";
    const cacheKey = `coaching:attendance:sessions:${standard}:${batch}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const conditions = [];
          if (standard && standard !== "ALL") {
            conditions.push(sql`coalesce(${attendanceTable.batch}, ${studentsTable.batch}) ILIKE ${`%${standard}%`}`);
          }
          if (batch && batch !== "ALL") {
            conditions.push(sql`coalesce(${attendanceTable.batch}, ${studentsTable.batch}) ILIKE ${`%${batch}%`}`);
          }

          const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

          const rows = await db
            .select({
              date: attendanceTable.date,
              batch: sql<string>`coalesce(${attendanceTable.batch}, ${studentsTable.batch})`,
              totalMarked: sql<number>`count(${attendanceTable.id})::int`,
              presentCount: sql<number>`count(case when ${attendanceTable.status} = 'PRESENT' then 1 end)::int`,
              absentCount: sql<number>`count(case when ${attendanceTable.status} = 'ABSENT' then 1 end)::int`,
              lateCount: sql<number>`count(case when ${attendanceTable.status} = 'LATE' then 1 end)::int`,
            })
            .from(attendanceTable)
            .innerJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
            .where(whereClause)
            .groupBy(attendanceTable.date, sql`coalesce(${attendanceTable.batch}, ${studentsTable.batch})`)
            .orderBy(sql`${attendanceTable.date} desc`);

          return rows.map((r) => {
            const total = Number(r.totalMarked || 0);
            const present = Number(r.presentCount || 0);
            const absent = Number(r.absentCount || 0);
            const late = Number(r.lateCount || 0);
            const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;
            return {
              date: r.date,
              batch: r.batch,
              totalMarked: total,
              presentCount: present,
              absentCount: absent,
              lateCount: late,
              rate: `${rate}%`,
            };
          });
        } catch (err) {
          appLogger.error("AttendanceService.getSessionsSummary error", err);
          return [];
        }
      },
      60
    );
  }
  async getAttendance(params?: { date?: string; batch?: string }) {
    const today = getTodayDate();
    const date = params?.date || today;
    const batch = params?.batch || "all";
    const cacheKey = `coaching:attendance:${date}:${batch}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const isTodayOrFuture = date >= today;
          const conditions = [
            sql`(${studentsTable.status} = 'ACTIVE' OR ${attendanceTable.id} IS NOT NULL)`,
          ];

          if (!isTodayOrFuture) {
            conditions.push(
              sql`(COALESCE(${studentsTable.dateOfAdmission}, DATE(${studentsTable.createdAt} AT TIME ZONE 'Asia/Kolkata')) <= ${date}::date OR ${attendanceTable.id} IS NOT NULL)`
            );
          }

          if (batch && batch.toLowerCase() !== "all") {
            if (isTodayOrFuture) {
              conditions.push(
                sql`(${studentsTable.batch} ILIKE ${`%${batch}%`} OR ${attendanceTable.batch} ILIKE ${`%${batch}%`})`
              );
            } else {
              conditions.push(
                sql`coalesce(${attendanceTable.batch}, ${studentsTable.batch}) ILIKE ${`%${batch}%`}`
              );
            }
          }

          // Unified Single-Query LEFT JOIN: fetches student details, promotion history, and attendance status
          const query = db
            .select({
              id: attendanceTable.id,
              studentId: studentsTable.id,
              name: usersTable.name,
              rollNo: studentsTable.rollNo,
              batch: sql<string>`coalesce(${attendanceTable.batch}, ${studentsTable.batch})`,
              currentBatch: studentsTable.batch,
              phone: usersTable.phone,
              parentPhone: studentsTable.parentPhone,
              email: studentsTable.email,
              schoolName: studentsTable.schoolName,
              previousMarks: studentsTable.previousMarks,
              statusFlag: studentsTable.status,
              promotionHistory: studentsTable.promotionHistory,
              date: attendanceTable.date,
              slot: attendanceTable.slot,
              topicCovered: attendanceTable.topicCovered,
              status: attendanceTable.status,
              remark: attendanceTable.remark,
            })
            .from(studentsTable)
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
            .leftJoin(
              attendanceTable,
              and(
                eq(attendanceTable.studentId, studentsTable.id),
                eq(attendanceTable.date, date)
              )
            );

          const rows = await query.where(and(...conditions)).orderBy(studentsTable.rollNo);
          return rows || [];
        } catch (err) {
          appLogger.error("AttendanceService.getAttendance error", err);
          throw err;
        }
      },
      60
    );
  }

  async recordBulkAttendance(dto: RecordBulkAttendanceDTO) {
    const { date, records } = dto;
    if (!records || records.length === 0) {
      return { success: true, count: 0, date };
    }

    const studentIds = records.map((r) => r.studentId).filter((id) => Boolean(id));

    // Delete existing records for these students on this date to prevent duplicate rows
    if (studentIds.length > 0) {
      try {
        await db
          .delete(attendanceTable)
          .where(and(eq(attendanceTable.date, date), inArray(attendanceTable.studentId, studentIds)));
      } catch (delErr) {
        appLogger.warn("Notice: delete existing attendance fallback", delErr);
      }
    }

    // Fetch student batches to permanently lock session batch at time of recording attendance
    const students = await db
      .select({ id: studentsTable.id, batch: studentsTable.batch })
      .from(studentsTable)
      .where(inArray(studentsTable.id, studentIds));
    const studentBatchMap = new Map(students.map((s) => [s.id, s.batch]));

    // Bulk insert all fresh records in ONE single database query (with permanently frozen batch)
    const recordsToInsert = records.map((record) => ({
      studentId: record.studentId,
      date,
      batch: studentBatchMap.get(record.studentId) || null,
      slot: dto.slot || null,
      topicCovered: dto.topicCovered || null,
      status: record.status,
      remark: record.remark || null,
    }));

    await db.insert(attendanceTable).values(recordsToInsert);

    // Invalidate caches
    await cacheManager.delPrefix("coaching:attendance");
    await cacheManager.delPrefix("coaching:students");
    appLogger.info(`Recorded attendance for ${records.length} students on ${date} (in 1 bulk query)`);

    return {
      success: true,
      count: records.length,
      date,
    };
  }

  async getStudentAttendance(params: number | { studentId?: number; userId?: number }) {
    const queryStudentId = typeof params === "number" ? params : params.studentId;
    const queryUserId = typeof params === "number" ? undefined : params.userId;
    const cacheKey = queryUserId
      ? `coaching:attendance:user:${queryUserId}`
      : `coaching:attendance:student:${queryStudentId}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const [student] = await db
            .select({
              id: studentsTable.id,
              createdAt: studentsTable.createdAt,
              batch: studentsTable.batch,
              rollNo: studentsTable.rollNo,
              promotionHistory: studentsTable.promotionHistory,
            })
            .from(studentsTable)
            .where(
              queryUserId
                ? eq(studentsTable.userId, queryUserId)
                : eq(studentsTable.id, Number(queryStudentId))
            )
            .limit(1);

          if (!student) {
            return {
              totalClasses: 0,
              present: 0,
              late: 0,
              absent: 0,
              rate: "100%",
              currentBatch: "",
              currentStandard: "",
              promotionHistory: [],
              logs: [],
            };
          }

          const studentBatch = student.batch || "";
          const currentStandard = studentBatch.match(/(9th|10th|11th|12th)/i)?.[0] || "";
          const promotionHistory = Array.isArray(student.promotionHistory)
            ? student.promotionHistory
            : [];

          // Fetch ALL attendance logs across current & pre-promotion classes (newest first)
          const rows = await db
            .select()
            .from(attendanceTable)
            .where(eq(attendanceTable.studentId, student.id))
            .orderBy(sql`${attendanceTable.date} desc`);

          if (rows && rows.length > 0) {
            const total = rows.length;
            const present = rows.filter((r) => r.status === "PRESENT").length;
            const late = rows.filter((r) => r.status === "LATE").length;
            const absent = total - present - late;
            const rate = Math.round(((present + late * 0.5) / total) * 100);
            return {
              totalClasses: total,
              present,
              late,
              absent,
              rate: `${rate}%`,
              currentBatch: studentBatch,
              currentStandard,
              promotionHistory,
              logs: rows,
            };
          }

          return {
            totalClasses: 0,
            present: 0,
            late: 0,
            absent: 0,
            rate: "100%",
            currentBatch: studentBatch,
            currentStandard,
            promotionHistory,
            logs: [],
          };
        } catch (err) {
          appLogger.error(`AttendanceService.getStudentAttendance error`, err);
          throw err;
        }
      },
      60
    );
  }
}

export const attendanceService = new AttendanceService();
