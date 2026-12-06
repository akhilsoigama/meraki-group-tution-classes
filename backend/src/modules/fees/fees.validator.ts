import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Collect Fee Installment
 */
export const collectFeeSchema = vine.object({
  feeId: vine.number().positive().optional(),
  studentId: vine.number().positive().optional(),
  month: vine.string().trim().optional(),
  amountPaid: vine.union([
    vine.union.if((val) => typeof val === "number", vine.number()),
    vine.union.else(vine.string()),
  ]),
  paymentMode: vine.enum(["UPI", "CASH"]),
  transactionId: vine.string().trim().optional(),
});

export const validateCollectFeeCompiler = vine.compile(collectFeeSchema);

export const studentPayFeeSchema = vine.object({
  feeId: vine.number().positive(),
  transactionId: vine
    .string()
    .trim()
    .minLength(6)
    .maxLength(80)
    .regex(/^[A-Za-z0-9\-_]+$/),
});

export const validateStudentPayFeeCompiler = vine.compile(studentPayFeeSchema);

export async function validateCollectFeeInput(raw: unknown) {
  try {
    const data = await validateCollectFeeCompiler.validate(raw);
    if (!data.feeId && (!data.studentId || !data.month)) {
      return {
        isValid: false as const,
        data: undefined,
        errors: { feeId: "Either feeId or (studentId and month) are required" },
      };
    }
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
