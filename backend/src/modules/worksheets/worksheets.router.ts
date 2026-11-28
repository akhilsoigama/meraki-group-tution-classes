import { router, publicProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { worksheetsService } from "./worksheets.service.js";
import { validateWorksheetMetadataCompiler } from "./worksheets.validator.js";

export const worksheetsRouter = router({
  // Query: List worksheets filtered by class
  list: publicProcedure
    .input((input: unknown) => {
      if (typeof input === "string") return input;
      return (input as { className?: string } | undefined)?.className;
    })
    .query(async ({ input }) => {
      return await worksheetsService.listWorksheets(input);
    }),

  // Query: Get single worksheet
  byId: publicProcedure
    .input((input: unknown) => {
      const id = Number(typeof input === "object" && input !== null ? (input as any).id : input);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid worksheet ID is required" });
      return id;
    })
    .query(async ({ input }) => {
      const ws = await worksheetsService.getWorksheetById(input);
      if (!ws) throw new TRPCError({ code: "NOT_FOUND", message: "Worksheet not found" });
      return ws;
    }),

  // Mutation: Create worksheet (ADMIN / TEACHER only)
  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateWorksheetMetadataCompiler.validate(input);
        return await worksheetsService.createWorksheet(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate worksheet data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Update worksheet (ADMIN / TEACHER only)
  update: adminProcedure
    .input((raw: any) => {
      const id = Number(raw?.id);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid worksheet ID is required" });
      return { id, data: raw?.data || raw };
    })
    .mutation(async ({ input }) => {
      return await worksheetsService.updateWorksheet(input.id, input.data);
    }),

  // Mutation: Delete worksheet (ADMIN / TEACHER only)
  delete: adminProcedure
    .input((input: unknown) => {
      const id = Number(typeof input === "object" && input !== null ? (input as any).id : input);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid worksheet ID is required" });
      return id;
    })
    .mutation(async ({ input }) => {
      return await worksheetsService.deleteWorksheet(input);
    }),
});
