import {
  router,
  protectedProcedure,
  adminProcedure,
  resolveStudentScopeForUser,
} from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { worksheetsService } from "./worksheets.service.js";
import { validateWorksheetMetadataCompiler } from "./worksheets.validator.js";

export const worksheetsRouter = router({
  // Query: List worksheets filtered by class (STUDENT restricted to own class)
  list: protectedProcedure
    .input((input: unknown) => {
      if (typeof input === "string") return input;
      return (input as { className?: string } | undefined)?.className;
    })
    .query(async ({ ctx, input }) => {
      if (ctx.user.role === "STUDENT") {
        const scope = await resolveStudentScopeForUser(ctx.user.id);
        if (!scope || !scope.className) return [];
        return await worksheetsService.listWorksheets(scope.className);
      }
      return await worksheetsService.listWorksheets(input);
    }),

  // Query: Get single worksheet (STUDENT restricted to own class)
  byId: protectedProcedure
    .input((input: unknown) => {
      const id = Number(typeof input === "object" && input !== null ? (input as any).id : input);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid worksheet ID is required" });
      return id;
    })
    .query(async ({ ctx, input }) => {
      const ws = await worksheetsService.getWorksheetById(input);
      if (!ws) throw new TRPCError({ code: "NOT_FOUND", message: "Worksheet not found" });
      if (ctx.user.role === "STUDENT") {
        const scope = await resolveStudentScopeForUser(ctx.user.id);
        const wsClass = String(ws.className || "").toLowerCase();
        if (!scope || (wsClass && wsClass !== "all" && wsClass !== scope.className)) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied to another class worksheet" });
        }
      }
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
