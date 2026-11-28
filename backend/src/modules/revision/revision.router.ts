import { router, publicProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { revisionService } from "./revision.service.js";
import { validateCreateRevisionCompiler } from "./revision.validator.js";

export const revisionRouter = router({
  list: publicProcedure.query(async () => {
    return await revisionService.listNotes();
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
