import { router, protectedProcedure, adminProcedure, resolveStudentIdForUser } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { feesService } from "./fees.service.js";
import {
  validateCollectFeeCompiler,
  validateStudentPayFeeCompiler,
} from "./fees.validator.js";

export const feesRouter = router({
  // Query: List all students' fee records (ADMIN / TEACHER only)
  list: adminProcedure
    .input((input: unknown) => (input as { month?: string; status?: string }) || {})
    .query(async ({ input }) => {
      return await feesService.listFees(input);
    }),

  // Query: Get fee payment receipts for a specific student (scoped to logged-in Student)
  byStudent: protectedProcedure
    .input((input: unknown) => {
      const studentId = Number(typeof input === "object" && input !== null ? (input as any).studentId : input);
      if (!studentId || isNaN(studentId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valid studentId is required" });
      }
      return studentId;
    })
    .query(async ({ input, ctx }) => {
      let targetStudentId = input;
      if (ctx.user?.role === "STUDENT") {
        const ownStudentId = await resolveStudentIdForUser(ctx.user.id);
        if (!ownStudentId) return [];
        targetStudentId = ownStudentId;
      }
      return await feesService.getStudentFees(targetStudentId);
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

  // Query: Get institute UPI QR configuration for student fee payments
  getPaymentQrConfig: protectedProcedure.query(() => {
    return feesService.getPaymentQrConfig();
  }),

  // Mutation: Student submits UPI QR payment confirmation (sets PAID & surfaces notification to Admin)
  submitStudentPayment: protectedProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input, ctx }) => {
      try {
        const validated = await validateStudentPayFeeCompiler.validate(input);
        const ownStudentId = await resolveStudentIdForUser(ctx.user.id);
        if (!ownStudentId) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Student profile not found for this account.",
          });
        }
        return await feesService.submitStudentPayment(
          ownStudentId,
          validated.feeId,
          validated.transactionId
        );
      } catch (err: any) {
        if (err instanceof TRPCError) throw err;
        const msg =
          (Array.isArray(err?.messages) && err.messages[0]?.message) ||
          err?.message ||
          "Failed to submit fee payment";
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: msg,
        });
      }
    }),

  // Mutation: Manually run daily 3-day fee due reminder check now (ADMIN / TEACHER only)
  triggerDailyReminders: adminProcedure.mutation(async () => {
    return await feesService.processDailyFeeReminders();
  }),
});
