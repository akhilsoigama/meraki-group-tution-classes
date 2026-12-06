import { router, protectedProcedure, adminProcedure, resolveStudentIdForUser } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { marksheetsService } from "./marksheets.service.js";
import { validateUploadMarksheetCompiler } from "./marksheets.validator.js";

export const marksheetsRouter = router({
  list: protectedProcedure
    .input((input: unknown) => {
      const val = (input as { standard?: string; studentId?: number } | undefined) || {};
      return {
        standard: typeof val.standard === "string" ? val.standard : "ALL",
        studentId: typeof val.studentId === "number" ? val.studentId : undefined,
      };
    })
    .query(async ({ ctx, input }) => {
      if (ctx.user.role === "STUDENT") {
        const ownStudentId = await resolveStudentIdForUser(ctx.user.id);
        if (!ownStudentId) return [];
        return await marksheetsService.listMarksheets({
          standard: "ALL",
          studentId: ownStudentId,
        });
      }
      return await marksheetsService.listMarksheets(input);
    }),

  byId: protectedProcedure
    .input((input: unknown) => {
      const id = Number(typeof input === "object" && input !== null ? (input as any).id : input);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid marksheet ID is required" });
      return id;
    })
    .query(async ({ ctx, input }) => {
      const item = await marksheetsService.getMarksheetById(input);
      if (!item) throw new TRPCError({ code: "NOT_FOUND", message: "Marksheet not found" });
      if (ctx.user.role === "STUDENT") {
        const ownStudentId = await resolveStudentIdForUser(ctx.user.id);
        if (!ownStudentId || Number(item.studentId) !== ownStudentId) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied to another student's marksheet" });
        }
      }
      return item;
    }),

  upload: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateUploadMarksheetCompiler.validate(input);
        return await marksheetsService.uploadMarksheet(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate marksheet data",
          cause: err.messages,
        });
      }
    }),

  delete: adminProcedure
    .input((raw: any) => {
      const id = Number(typeof raw === "object" && raw !== null ? raw.id : raw);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid marksheet ID is required" });
      return id;
    })
    .mutation(async ({ input }) => {
      return await marksheetsService.deleteMarksheet(input);
    }),
});
