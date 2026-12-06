import { router, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { expensesService } from "./expenses.service.js";
import {
  validateCreateExpenseCompiler,
  validateUpdateExpenseCompiler,
} from "./expenses.validator.js";

export const expensesRouter = router({
  // Query: Get all expenses summary (ADMIN / TEACHER only)
  list: adminProcedure
    .input((input: unknown) => {
      if (typeof input === "string") return input;
      return (input as { month?: string } | undefined)?.month;
    })
    .query(async ({ input }) => {
      return await expensesService.listExpenses(input);
    }),

  // Mutation: Record new institute expense (ADMIN / TEACHER only)
  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateExpenseCompiler.validate(input);
        return await expensesService.createExpense(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate expense data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Update existing expense (ADMIN / TEACHER only)
  update: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateUpdateExpenseCompiler.validate(input);
        const { id, ...fields } = validated;
        return await expensesService.updateExpense(id, fields as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to update expense",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Delete expense (ADMIN / TEACHER only)
  delete: adminProcedure
    .input((id: unknown) => Number(id))
    .mutation(async ({ input }) => {
      if (!input || isNaN(input)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valid expense ID is required" });
      }
      try {
        return await expensesService.deleteExpense(input);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to delete expense",
        });
      }
    }),
});
