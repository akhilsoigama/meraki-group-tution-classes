import { router, protectedProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { feesService } from "./fees.service.js";
import { validateCollectFeeCompiler } from "./fees.validator.js";

export const feesRouter = router({
  // Query: List fee records with optional month and status filter
  list: protectedProcedure
    .input((input: unknown) => (input as { month?: string; status?: string }) || {})
    .query(async ({ input }) => {
      return await feesService.listFees(input);
    }),

  // Query: Get fee payment receipts for a specific student
  byStudent: protectedProcedure
    .input((input: unknown) => {
      const studentId = Number(typeof input === "object" && input !== null ? (input as any).studentId : input);
      if (!studentId || isNaN(studentId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valid studentId is required" });
      }
      return studentId;
    })
    .query(async ({ input }) => {
      return await feesService.getStudentFees(input);
    }),

  // Mutation: Record/Collect installment payment (ADMIN / TEACHER only)
  collect: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCollectFeeCompiler.validate(input);
        return await feesService.collectFee(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate fee payment",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Generate personalized WhatsApp reminder link (ADMIN / TEACHER only)
  generateReminder: adminProcedure
    .input((raw: unknown) => {
      const feeId = Number(typeof raw === "object" && raw !== null ? (raw as any).feeId || (raw as any).id : raw);
      if (!feeId || isNaN(feeId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valid fee installment ID is required" });
      }
      return feeId;
    })
    .mutation(async ({ input }) => {
      try {
        return await feesService.generateFeeReminder(input);
      } catch (err: any) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: err.message || "Failed to generate reminder",
        });
      }
    }),
});
