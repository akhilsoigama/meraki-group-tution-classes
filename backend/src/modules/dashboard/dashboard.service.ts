import { cacheManager } from "../../core/redis.js";
import { studentsService } from "../students/students.service.js";
import { attendanceService } from "../attendance/attendance.service.js";
import { feesService } from "../fees/fees.service.js";
import { expensesService } from "../expenses/expenses.service.js";
import { queriesService } from "../queries/queries.service.js";
import { announcementsService } from "../announcements/announcements.service.js";
import { testsService } from "../tests-marks/tests.service.js";
import { timetableService } from "../timetable/timetable.service.js";
import type { AdminDashboardSummary } from "./dashboard.model.js";

const CLASSES_ORDER = ["9th", "10th", "11th", "12th"] as const;

function parseAmount(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const cleaned = String(value ?? "").replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export class DashboardService {
  async getAdminSummary(): Promise<AdminDashboardSummary> {
    return await cacheManager.getOrSet(
      "dashboard:admin-summary",
      async () => {
        const [
          students,
          standardsOverview,
          fees,
          expensesRaw,
          doubts,
          announcements,
          tests,
          timetableData,
        ] = await Promise.all([
          studentsService.listStudents({}),
          attendanceService.getStandardsOverview(),
          feesService.listFees({}),
          expensesService.listExpenses(),
          queriesService.listQueries({}),
          announcementsService.listAnnouncements(),
          testsService.listTests({}),
          timetableService.getSchedule(),
        ]);

        // 1. Student Stats
        const studentList = Array.isArray(students) ? students : [];
        const activeStudents = studentList.filter((s: any) => s.status !== "INACTIVE");
        let batchA = 0;
        let batchB = 0;
        const classCounts: Record<string, number> = {
          "9th": 0,
          "10th": 0,
          "11th": 0,
          "12th": 0,
        };

        for (const s of activeStudents as any[]) {
          const batchStr = String(s.batch || "");
          const matchedClass = CLASSES_ORDER.find(
            (c) => s.className === c || batchStr.toLowerCase().includes(c.toLowerCase())
          );
          if (matchedClass) {
            classCounts[matchedClass] += 1;
          }
          if (batchStr.toLowerCase().includes("batch b")) {
            batchB += 1;
          } else {
            batchA += 1;
          }
        }

        // 2. Attendance Stats
        const attItems = Array.isArray(standardsOverview) ? standardsOverview : [];
        const activeStandards = attItems.filter((i) => i.enrolledCount > 0);
        const markedStandards = activeStandards.filter((i) => i.todayMarked);
        const unmarkedStandards = activeStandards.filter((i) => !i.todayMarked && !i.isHoliday);
        const isHoliday = attItems.length > 0 && attItems.every((i) => i.isHoliday);
        const holidayReason = attItems.find((i) => i.holidayReason)?.holidayReason || "Holiday";
        const totalPresent = attItems.reduce((sum, i) => sum + (i.todayPresent || 0), 0);
        const totalAbsent = attItems.reduce((sum, i) => sum + (i.todayAbsent || 0), 0);

        // 3. Finance Stats (Fees + Expenses)
        const feeList = Array.isArray(fees) ? fees : [];
        const expenseList = Array.isArray(expensesRaw)
          ? expensesRaw
          : Array.isArray((expensesRaw as any)?.data)
            ? (expensesRaw as any).data
            : Array.isArray((expensesRaw as any)?.items)
              ? (expensesRaw as any).items
              : [];

        let collected = 0;
        let pendingDues = 0;
        let paidCount = 0;
        let pendingCount = 0;
        let verificationCount = 0;
        let reminderDueCount = 0;

        for (const f of feeList as any[]) {
          const due = parseAmount(f.amountDue);
          const paid = parseAmount(f.amountPaid);

          if (f.status === "PAID") {
            collected += paid > 0 ? paid : due;
            paidCount += 1;
          } else {
            collected += paid;
            pendingDues += Math.max(due - paid, 0);
            if (f.status === "VERIFICATION") {
              verificationCount += 1;
            } else {
              pendingCount += 1;
            }
            if (f.isReminderDue) {
              reminderDueCount += 1;
            }
          }
        }

        const totalExpenses = expenseList.reduce(
          (sum: number, e: any) => sum + parseAmount(e.amount),
          0
        );

        // 4. Doubts Stats
        const doubtList = Array.isArray(doubts) ? doubts : [];
        const pendingDoubts = doubtList.filter(
          (q: any) => String(q.status).toUpperCase() !== "RESOLVED"
        );

        // 5. Announcements & Tests
        const announcementList = Array.isArray(announcements) ? announcements : [];
        const testList = Array.isArray(tests) ? tests : [];

        return {
          studentStats: {
            total: studentList.length,
            activeCount: activeStudents.length,
            inactiveCount: studentList.length - activeStudents.length,
            batchA,
            batchB,
            classCounts,
          },
          attendanceStats: {
            items: attItems,
            activeCount: activeStandards.length,
            markedCount: markedStandards.length,
            unmarkedStandards,
            isHoliday,
            holidayReason,
            totalPresent,
            totalAbsent,
          },
          financeStats: {
            collected,
            pendingDues,
            paidCount,
            pendingCount,
            verificationCount,
            reminderDueCount,
            totalPendingRecords: pendingCount + verificationCount,
            totalExpenses,
            expenseEntries: expenseList.length,
            netBalance: collected - totalExpenses,
            recentExpenses: expenseList.slice(0, 3).map((e: any) => ({
              id: e.id,
              title: e.title,
              amount: e.amount,
            })),
          },
          doubtStats: {
            total: doubtList.length,
            pendingCount: pendingDoubts.length,
            resolvedCount: doubtList.length - pendingDoubts.length,
            pendingQueue: pendingDoubts.slice(0, 4).map((q: any) => ({
              id: q.id,
              studentName: q.studentName,
              rollNo: q.rollNo,
              subject: q.subject,
              question: q.question,
            })),
          },
          timetableData:
            timetableData && typeof timetableData === "object"
              ? {
                MWF: Array.isArray((timetableData as any).MWF) ? (timetableData as any).MWF : [],
                TTS: Array.isArray((timetableData as any).TTS) ? (timetableData as any).TTS : [],
              }
              : { MWF: [], TTS: [] },
          announcementsTotal: announcementList.length,
          recentAnnouncements: announcementList.slice(0, 3).map((a: any) => ({
            id: a.id,
            title: a.title,
            date: a.date,
            createdAt: a.createdAt,
            type: a.type,
          })),
          testsTotal: testList.length,
          recentTests: testList.slice(0, 4).map((t: any) => ({
            id: t.id,
            testName: t.testName,
            subject: t.subject,
            batch: t.batch,
            testDate: t.testDate,
            testType: t.testType,
            totalMarks: Number(t.totalMarks) || 0,
          })),
        };
      },
      30
    );
  }
}

export const dashboardService = new DashboardService();
