import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

export const createRevisionSchema = vine.object({
  subject: vine.string().trim().minLength(2),
  className: vine.string().trim().minLength(1),
  title: vine.string().trim().minLength(2),
  type: vine.enum(["FORMULA_SHEET", "MIND_MAP", "SUMMARY"]),
  pages: vine.number().positive(),
  fileUrl: vine.string().optional(),
});

export const validateCreateRevisionCompiler = vine.compile(createRevisionSchema);

export async function validateCreateRevisionInput(raw: unknown) {
  try {
    const data = await validateCreateRevisionCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
