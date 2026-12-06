import { eq, and, or, desc, ilike, sql } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { testsTable, testMarksTable, studentsTable, usersTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { TestEntity, StudentMarkRowModel, calculateGrade } from "./tests.model.js";

export class TestsService {
  async listTests(params?: { batch?: string; subject?: string; testType?: string }): Promise<TestEntity[]> {
    const { batch, subject, testType } = params || {};
    const cacheKey = `coaching:tests:${testType || "all"}:${batch || "all"}:${subject || "all"}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const conditions = [];
          if (testType && testType.toLowerCase() !== "all") {
            conditions.push(eq(testsTable.testType, testType as any));
          }
          if (batch && batch.toLowerCase() !== "all") {
            conditions.push(eq(testsTable.batch, batch));
          }
          if (subject && subject.toLowerCase() !== "all") {
            conditions.push(eq(testsTable.subject, subject));
          }

          const query = db.select().from(testsTable);
          const rows =
            conditions.length > 0
              ? await query.where(and(...conditions)).orderBy(desc(testsTable.testDate), desc(testsTable.id))
              : await query.orderBy(desc(testsTable.testDate), desc(testsTable.id));

          if (!rows || rows.length === 0) return [];

          // Group-by counts to get number of graded students per test in 1 fast query
          let countMap = new Map<number, number>();
          try {
            const counts = await db
              .select({
                testId: testMarksTable.testId,
                cnt: sql<number>`count(*)::int`,
              })
              .from(testMarksTable)
              .groupBy(testMarksTable.testId);

            for (const c of counts) {
              countMap.set(c.testId, Number(c.cnt) || 0);
            }
          } catch (cntErr) {
            appLogger.warn("Failed to load test marks counts", cntErr);
          }

          return rows.map((t) => ({
            ...t,
            gradedCount: countMap.get(t.id) || 0,
          })) as TestEntity[];
        } catch (err) {
          appLogger.error("TestsService.listTests error", err);
          return [];
        }
      },
      60
    );
  }

  async createTest(data: {
    testName: string;
    testType: "CT" | "GT";
    subject: string;
    batch: string;
    totalMarks: string | number;
    testDate: string;
  }): Promise<TestEntity> {
    const [newTest] = await db
      .insert(testsTable)
      .values({
        testName: data.testName,
        testType: data.testType,
        subject: data.subject,
        batch: data.batch,
        totalMarks: String(data.totalMarks),
        testDate: data.testDate,
      })
      .returning();

    await cacheManager.delPrefix("coaching:tests");
    appLogger.info(`Created new test '${data.testName}' (${data.testType}) for ${data.batch}`);
    return newTest as TestEntity;
  }

  async updateTest(testId: number, data: Partial<TestEntity>): Promise<TestEntity | null> {
    const updates: Record<string, any> = {};
    if (data.testName) updates.testName = data.testName;
    if (data.testType) updates.testType = data.testType;
    if (data.subject) updates.subject = data.subject;
    if (data.batch) updates.batch = data.batch;
    if (data.totalMarks) updates.totalMarks = String(data.totalMarks);
    if (data.testDate) updates.testDate = data.testDate;

    const [updated] = await db
      .update(testsTable)
      .set(updates)
      .where(eq(testsTable.id, testId))
      .returning();

    await cacheManager.delPrefix("coaching:tests");
    return (updated as TestEntity) || null;
  }

  async deleteTest(testId: number): Promise<boolean> {
    // Atomically delete marks and test in a single transaction
    await db.transaction(async (tx) => {
      await tx.delete(testMarksTable).where(eq(testMarksTable.testId, testId));
      await tx.delete(testsTable).where(eq(testsTable.id, testId));
    });
    await cacheManager.delPrefix("coaching:tests");
    appLogger.info(`Deleted test ID ${testId}`);
    return true;
  }

  async getTestMarks(testId: number) {
    const cacheKey = `coaching:tests:${testId}:marks`;
    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const [test] = await db
            .select()
            .from(testsTable)
            .where(eq(testsTable.id, testId))
            .limit(1);

          if (!test) return null;

          // Strictly filter students enrolled on or before the test date
          const conditions = [
            sql`DATE(${studentsTable.createdAt}) <= ${test.testDate}`,
          ];

          if (test.batch && test.batch.toLowerCase() !== "all") {
            conditions.push(
              sql`(${studentsTable.batch} ILIKE ${`%${test.batch}%`} OR ${testMarksTable.id} IS NOT NULL)`
            );
          }

          // Unified Single-Query LEFT JOIN: fetches students enrolled on or before test date + their existing marks
          const query = db
            .select({
              id: testMarksTable.id,
              studentId: studentsTable.id,
              studentName: usersTable.name,
              rollNo: studentsTable.rollNo,
              batch: studentsTable.batch,
              marksObtained: testMarksTable.marksObtained,
              remark: testMarksTable.remark,
              notes: testMarksTable.notes,
            })
            .from(studentsTable)
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
            .leftJoin(
              testMarksTable,
              and(
                eq(testMarksTable.studentId, studentsTable.id),
                eq(testMarksTable.testId, testId)
              )
            );

          const rows = await query.where(and(...conditions)).orderBy(studentsTable.rollNo);

          const totalMarksNum = Number(test.totalMarks) || 100;
          const enrichedMarks: StudentMarkRowModel[] = (rows || []).map((r) => {
            const hasMarks = r.marksObtained !== null && r.marksObtained !== undefined && r.marksObtained !== "";
            const marksNum = hasMarks ? Number(r.marksObtained) : null;
            const isAbsent = r.remark === "AB";
            const pct = marksNum !== null && !isAbsent ? Math.round((marksNum / totalMarksNum) * 100) : 0;
            return {
              studentId: r.studentId,
              studentName: r.studentName,
              rollNo: r.rollNo,
              batch: r.batch,
              marksObtained: hasMarks ? String(r.marksObtained) : null,
              remark: r.remark || "OK",
              notes: r.notes || "",
              isAbsent,
              percentage: pct,
              grade: isAbsent ? "AB" : marksNum !== null ? calculateGrade(marksNum, totalMarksNum) : "—",
            };
          });

          return {
            test,
            marks: enrichedMarks,
          };
        } catch (err) {
          appLogger.error(`TestsService.getTestMarks(${testId}) error`, err);
          return null;
        }
      },
      60
    );
  }

  async getStudentMarks(studentId: number) {
    const cacheKey = `coaching:tests:student:${studentId}`;
    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        // Resolve studentId: check if studentId is studentsTable.id or studentsTable.userId
        let resolvedStudentId = studentId;
        const [st] = await db
          .select({ id: studentsTable.id })
          .from(studentsTable)
          .where(or(eq(studentsTable.id, studentId), eq(studentsTable.userId, studentId)))
          .limit(1);
        if (st) {
          resolvedStudentId = st.id;
        }

        const rows = await db
          .select({
            id: testMarksTable.id,
            testId: testMarksTable.testId,
            testName: testsTable.testName,
            testType: testsTable.testType,
            subject: testsTable.subject,
            testDate: testsTable.testDate,
            totalMarks: testsTable.totalMarks,
            marksObtained: testMarksTable.marksObtained,
            remark: testMarksTable.remark,
            notes: testMarksTable.notes,
          })
          .from(testMarksTable)
          .innerJoin(testsTable, eq(testMarksTable.testId, testsTable.id))
          .where(eq(testMarksTable.studentId, resolvedStudentId))
          .orderBy(desc(testsTable.testDate));

        return rows || [];
      },
      120
    );
  }

  async recordTestMarks(
    testId: number,
    marksList: Array<{
      studentId: number;
      marksObtained?: string | number;
      isAbsent?: boolean;
      remarks?: string;
      remark?: string;
      notes?: string;
    }>
  ) {
    if (!marksList || marksList.length === 0) return { success: true, count: 0 };

    // 1. Fetch all existing marks for this test in ONE single query (eliminates N+1 selects)
    const existingRows = await db
      .select({ id: testMarksTable.id, studentId: testMarksTable.studentId })
      .from(testMarksTable)
      .where(eq(testMarksTable.testId, testId));

    const existingMap = new Map<number, number>(
      existingRows.map((r) => [r.studentId, r.id])
    );

    const toInsert: Array<{
      testId: number;
      studentId: number;
      marksObtained: string;
      remark: string;
      notes: string | null;
    }> = [];

    const toUpdate: Array<{
      id: number;
      marksObtained: string;
      remark: string;
      notes: string | null;
    }> = [];

    for (const item of marksList) {
      const marksStr = item.isAbsent ? "0" : String(item.marksObtained ?? 0);
      const isAbs = Boolean(item.isAbsent);
      const remarkVal = isAbs ? "AB" : (item.remark || item.remarks || "OK");
      const notesVal = item.notes || item.remarks || null;
      const existingId = existingMap.get(item.studentId);

      if (existingId) {
        toUpdate.push({
          id: existingId,
          marksObtained: marksStr,
          remark: remarkVal,
          notes: notesVal,
        });
      } else {
        toInsert.push({
          testId,
          studentId: item.studentId,
          marksObtained: marksStr,
          remark: remarkVal,
          notes: notesVal,
        });
      }
    }

    // 2. Bulk insert new marks in 1 query
    if (toInsert.length > 0) {
      await db.insert(testMarksTable).values(toInsert);
    }

    // 3. Concurrently execute updates
    if (toUpdate.length > 0) {
      await Promise.all(
        toUpdate.map((u) =>
          db
            .update(testMarksTable)
            .set({
              marksObtained: u.marksObtained,
              remark: u.remark,
              notes: u.notes,
            })
            .where(eq(testMarksTable.id, u.id))
        )
      );
    }

    await cacheManager.delPrefix("coaching:tests");
    appLogger.info(
      `Recorded marks for ${marksList.length} students in test ID ${testId} (inserted: ${toInsert.length}, updated: ${toUpdate.length})`
    );
    return { success: true, count: marksList.length };
  }
}

export const testsService = new TestsService();
