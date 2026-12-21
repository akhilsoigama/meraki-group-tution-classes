import { router } from "./trpc.js";
import { authRouter } from "../modules/auth/auth.router.js";
import { studentsRouter } from "../modules/students/students.router.js";
import { attendanceRouter } from "../modules/attendance/attendance.router.js";
import { feesRouter } from "../modules/fees/fees.router.js";
import { expensesRouter } from "../modules/expenses/expenses.router.js";
import { testsRouter } from "../modules/tests-marks/tests.router.js";
import { worksheetsRouter } from "../modules/worksheets/worksheets.router.js";
import { timetableRouter } from "../modules/timetable/timetable.router.js";
import { announcementsRouter } from "../modules/announcements/announcements.router.js";
import { queriesRouter } from "../modules/queries/queries.router.js";
import { materialsRouter } from "../modules/materials/materials.router.js";
import { revisionRouter } from "../modules/revision/revision.router.js";
import { testPapersRouter } from "../modules/test-papers/test-papers.router.js";
import { marksheetsRouter } from "../modules/marksheets/marksheets.router.js";
import { dashboardRouter } from "../modules/dashboard/dashboard.router.js";

export const appRouter = router({
  auth: authRouter,
  students: studentsRouter,
  attendance: attendanceRouter,
  fees: feesRouter,
  expenses: expensesRouter,
  tests: testsRouter,
  worksheets: worksheetsRouter,
  timetable: timetableRouter,
  announcements: announcementsRouter,
  queries: queriesRouter,
  materials: materialsRouter,
  revision: revisionRouter,
  testPapers: testPapersRouter,
  marksheets: marksheetsRouter,
  dashboard: dashboardRouter,
});

export type AppRouter = typeof appRouter;
