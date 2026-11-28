import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

export const createTestPaperSchema = vine.object({
  testTitle: vine.string().trim().minLength(3),
  testType: vine.enum(["CT", "GT"]),
  className: vine.string().trim().minLength(1),
  subject: vine.string().trim().minLength(2),
  totalMarks: vine.number().positive(),
  durationMinutes: vine.number().positive(),
  scheduledDate: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: vine.enum(["UPCOMING", "ONGOING", "COMPLETED"]).optional(),
  fileUrl: vine.string().optional(),
});

export const validateCreateTestPaperCompiler = vine.compile(createTestPaperSchema);

export async function validateCreateTestPaperInput(raw: unknown) {
  try {
    const data = await validateCreateTestPaperCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
