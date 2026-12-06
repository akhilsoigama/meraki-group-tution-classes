import { router, protectedProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { studentsService } from "./students.service.js";
import {
  validateCreateStudentCompiler,
  validateUpdateStudentCompiler,
  validatePromoteStudentCompiler,
  validateBulkPromoteStudentsCompiler,
} from "./students.validator.js";

export const studentsRouter = router({
  // Query: List all students with optional batch & search filter (ADMIN / TEACHER only)
  list: adminProcedure
    .input((input: unknown) => (input as { batch?: string; search?: string }) || {})
    .query(async ({ input }) => {
      return await studentsService.listStudents(input);
    }),

  // Query: Get student details by ID (Admin/Teacher or owning Student only)
  byId: protectedProcedure
    .input((input: unknown) => {
      const id = typeof input === "object" && input !== null ? (input as any).id : input;
      const numId = Number(id);
      if (isNaN(numId)) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid student ID" });
      return numId;
    })
    .query(async ({ ctx, input }) => {
      const student = await studentsService.getStudentById(input);
      if (!student) throw new TRPCError({ code: "NOT_FOUND", message: "Student not found" });
      if (ctx.user.role === "STUDENT" && Number((student as any).userId) !== Number(ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied to another student's profile" });
      }
      return student;
    }),

  // Mutation: Enroll new student (ADMIN / TEACHER only)
  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateStudentCompiler.validate(input);
        return await studentsService.createStudent(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate student enrollment data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Update student profile (ADMIN / TEACHER only)
  update: adminProcedure
    .input((raw: any) => {
      const id = Number(raw?.id);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Student ID is required" });
      return { id, data: raw?.data || raw };
    })
    .mutation(async ({ input }) => {
      try {
        const validated = await validateUpdateStudentCompiler.validate(input.data);
        return await studentsService.updateStudent(input.id, validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate student update data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Promote student to next standard (ADMIN / TEACHER only)
  promote: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validatePromoteStudentCompiler.validate(input);
        return await studentsService.promoteStudent(validated.studentId, validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate student promotion data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Bulk promote all selected active students of a standard (ADMIN / TEACHER only)
  promoteBulk: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateBulkPromoteStudentsCompiler.validate(input);
        return await studentsService.promoteStudentsBulk(validated as any);
      } catch (err: any) {
        const msg =
          (Array.isArray(err?.messages) && err.messages[0]?.message) ||
          err?.message ||
          "Failed to bulk promote students";
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: msg,
          cause: err?.messages,
        });
      }
    }),

  // Mutation: Delete student (ADMIN / TEACHER only)
  delete: adminProcedure
    .input((raw: any) => {
      const id = Number(typeof raw === "object" && raw !== null ? raw.id : raw);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Student ID is required" });
      return id;
    })
    .mutation(async ({ input }) => {
      return await studentsService.deleteStudent(input);
    }),
});
