import {
  router,
  protectedProcedure,
  adminProcedure,
  resolveStudentScopeForUser,
  isItemMatchingStudentScope,
} from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { testsService } from "./tests.service.js";
import { validateCreateTestCompiler, validateRecordMarksCompiler } from "./tests.validator.js";

export const testsRouter = router({
  // Query: List tests filtered by batch, subject, testType (STUDENT restricted to own batch)
  list: protectedProcedure
    .input((input: unknown) => (input as { batch?: string; subject?: string; testType?: string }) || {})
    .query(async ({ ctx, input }) => {
      if (ctx.user.role === "STUDENT") {
        const scope = await resolveStudentScopeForUser(ctx.user.id);
        if (!scope) return [];
        const allTests = await testsService.listTests({
          subject: input?.subject,
          testType: input?.testType,
        });
        return allTests.filter((t) => isItemMatchingStudentScope(t.batch, scope));
      }
      return await testsService.listTests(input);
    }),

  // Query: Get marksheet for a specific test (ADMIN / TEACHER only)
  getMarks: adminProcedure
    .input((input: unknown) => {
      const testId = Number(typeof input === "object" && input !== null ? (input as any).testId : input);
      if (!testId || isNaN(testId)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid test ID is required" });
      return testId;
    })
    .query(async ({ input }) => {
      const data = await testsService.getTestMarks(input);
      if (!data) throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
      return data;
    }),

  // Query: Get student marks across all tests (scoped to logged-in Student)
  byStudent: protectedProcedure
    .input((input: unknown) => {
      const studentId = Number(typeof input === "object" && input !== null ? (input as any).studentId : input);
      if (!studentId || isNaN(studentId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valid student ID is required" });
      }
      return studentId;
    })
    .query(async ({ ctx, input }) => {
      const targetId = ctx.user.role === "STUDENT" ? ctx.user.id : input;
      return await testsService.getStudentMarks(targetId);
    }),

  // Mutation: Create test (ADMIN / TEACHER only)
  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateTestCompiler.validate(input);
        return await testsService.createTest(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate test data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Update test (ADMIN / TEACHER only)
  update: adminProcedure
    .input((raw: any) => {
      const id = Number(raw?.id);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid test ID is required" });
      return { id, data: raw?.data || raw };
    })
    .mutation(async ({ input }) => {
      const updated = await testsService.updateTest(input.id, input.data);
      if (!updated) throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
      return updated;
    }),

  // Mutation: Delete test (ADMIN / TEACHER only)
  delete: adminProcedure
    .input((raw: unknown) => {
      const id = Number(typeof raw === "object" && raw !== null ? (raw as any).id : raw);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid test ID is required" });
      return id;
    })
    .mutation(async ({ input }) => {
      return await testsService.deleteTest(input);
    }),

  // Mutation: Bulk record test marks (ADMIN / TEACHER only)
  recordMarks: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateRecordMarksCompiler.validate(input);
        return await testsService.recordTestMarks(validated.testId, validated.marks as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate marks data",
          cause: err.messages,
        });
      }
    }),
});
