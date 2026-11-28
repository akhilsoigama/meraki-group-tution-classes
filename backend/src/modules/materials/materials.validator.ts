import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Create Study Material Entry
 */
export const createMaterialSchema = vine.object({
  title: vine.string().trim().minLength(2),
  subject: vine.string().trim().minLength(2),
  batch: vine.string().trim().optional(),
  fileUrl: vine.string().trim().minLength(3),
  type: vine.enum(["WORKSHEET", "SOLUTION", "NOTES", "DOUBT"]),
  hasUnsolvedQues: vine.boolean().optional(),
});

export const validateCreateMaterialCompiler = vine.compile(createMaterialSchema);

export async function validateCreateMaterialInput(raw: unknown) {
  try {
    const data = await validateCreateMaterialCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
