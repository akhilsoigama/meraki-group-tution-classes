import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Submit Student Doubt Query
 */
export const createQuerySchema = vine.object({
  subject: vine.string().trim().minLength(2),
  question: vine.string().trim().minLength(5),
  className: vine.string().trim().optional(),
  rollNo: vine.string().trim().optional(),
});

/**
 * Vine Schema: Resolve Student Query
 */
export const resolveQuerySchema = vine.object({
  queryId: vine.number().positive(),
  reply: vine.string().trim().optional(),
  replyAttachmentUrl: vine.string().trim().optional(),
});

export const validateCreateQueryCompiler = vine.compile(createQuerySchema);
export const validateResolveQueryCompiler = vine.compile(resolveQuerySchema);

export async function validateCreateQueryInput(raw: unknown) {
  try {
    const data = await validateCreateQueryCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}

export async function validateResolveQueryInput(raw: unknown) {
  try {
    const data = await validateResolveQueryCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
