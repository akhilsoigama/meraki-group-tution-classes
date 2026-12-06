import { router, protectedProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { attendanceService } from "./attendance.service.js";
import { validateBulkAttendanceCompiler } from "./attendance.validator.js";

export const attendanceRouter = router({
  // Query: Get overview of 4 standards (ADMIN / TEACHER only)
  getStandardsOverview: adminProcedure.query(async () => {
    return await attendanceService.getStandardsOverview();
  }),

  // Query: Get past attendance sessions summary grouped by date & batch (ADMIN / TEACHER only)
  getSessionsSummary: adminProcedure
    .input((input: unknown) => {
      const q = (input as { standard?: string; batch?: string }) || {};
      return {
        standard: q.standard || "ALL",
        batch: q.batch || "ALL",
      };
    })
    .query(async ({ input }) => {
      return await attendanceService.getSessionsSummary(input);
    }),

  // Query: Get attendance records for a specific date and optional batch (ADMIN / TEACHER only)
  getByDate: adminProcedure
    .input((input: unknown) => {
      const q = (input as { date?: string; batch?: string }) || {};
      return {
        date: q.date || new Date().toISOString().split("T")[0],
        batch: q.batch,
      };
    })
    .query(async ({ input }) => {
      const records = await attendanceService.getAttendance(input);
      return { date: input.date, records };
    }),

  // Query: Get full attendance history & stats for a student (supports pre & post promotion)
  byStudent: protectedProcedure
    .input((input: unknown) => {
      const studentId = Number(typeof input === "object" && input !== null ? (input as any).studentId : input);
      return isNaN(studentId) ? 0 : studentId;
    })
    .query(async ({ ctx, input }) => {
      if (ctx.user?.role === "STUDENT") {
        return await attendanceService.getStudentAttendance({ userId: ctx.user.id });
      }
      if (!input) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valid studentId is required" });
      }
      return await attendanceService.getStudentAttendance({ studentId: input });
    }),

  // Mutation: Record bulk attendance (ADMIN / TEACHER only)
  recordBulk: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateBulkAttendanceCompiler.validate(input);
        return await attendanceService.recordBulkAttendance(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate bulk attendance data",
          cause: err.messages,
        });
      }
    }),
});
