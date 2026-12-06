import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

const amountField = vine.union([
  vine.union.if((val) => typeof val === "number", vine.number()),
  vine.union.else(vine.string()),
]);

/**
 * Vine Schema: Create Institute Expense
 */
export const createExpenseSchema = vine.object({
  title: vine.string().trim().minLength(2),
  amount: amountField,
  category: vine.string().trim().optional(),
  paymentMode: vine.string().trim().optional(),
  vendorName: vine.string().trim().optional(),
  receiptUrl: vine.string().trim().optional(),
  expenseDate: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

/**
 * Vine Schema: Update Institute Expense
 */
export const updateExpenseSchema = vine.object({
  id: vine.number().positive(),
  title: vine.string().trim().minLength(2).optional(),
  amount: amountField.optional(),
  category: vine.string().trim().optional(),
  paymentMode: vine.string().trim().optional(),
  vendorName: vine.string().trim().optional(),
  receiptUrl: vine.string().trim().optional(),
  expenseDate: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const validateCreateExpenseCompiler = vine.compile(createExpenseSchema);
export const validateUpdateExpenseCompiler = vine.compile(updateExpenseSchema);

export async function validateCreateExpenseInput(raw: unknown) {
  try {
    const data = await validateCreateExpenseCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
