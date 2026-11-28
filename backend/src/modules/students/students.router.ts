import { router, publicProcedure, protectedProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { studentsService } from "./students.service.js";
import { validateCreateStudentCompiler, validateUpdateStudentCompiler } from "./students.validator.js";

export const studentsRouter = router({
  // Query: List all students with optional batch & search filter
  list: protectedProcedure
    .input((input: unknown) => (input as { batch?: string; search?: string }) || {})
    .query(async ({ input }) => {
      return await studentsService.listStudents(input);
    }),

  // Query: Get student details by ID
  byId: protectedProcedure
    .input((input: unknown) => {
      const id = typeof input === "object" && input !== null ? (input as any).id : input;
      const numId = Number(id);
      if (isNaN(numId)) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid student ID" });
      return numId;
    })
    .query(async ({ input }) => {
      const student = await studentsService.getStudentById(input);
      if (!student) throw new TRPCError({ code: "NOT_FOUND", message: "Student not found" });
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
