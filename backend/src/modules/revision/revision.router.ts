import {
  router,
  protectedProcedure,
  adminProcedure,
  resolveStudentScopeForUser,
  isItemMatchingStudentScope,
} from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { revisionService } from "./revision.service.js";
import { validateCreateRevisionCompiler } from "./revision.validator.js";

export const revisionRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const allNotes = await revisionService.listNotes();
    if (ctx.user.role === "STUDENT") {
      const scope = await resolveStudentScopeForUser(ctx.user.id);
      if (!scope) return [];
      return allNotes.filter((n) => isItemMatchingStudentScope(n.className, scope));
    }
    return allNotes;
  }),

  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateRevisionCompiler.validate(input);
        return await revisionService.createNote(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate revision note",
          cause: err.messages,
        });
      }
    }),

  delete: adminProcedure
    .input((input: unknown) => {
      const id = Number(typeof input === "object" && input !== null ? (input as any).id : input);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid revision note ID is required" });
      return id;
    })
    .mutation(async ({ input }) => {
      return await revisionService.deleteNote(input);
    }),
});
