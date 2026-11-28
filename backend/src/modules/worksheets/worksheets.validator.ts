import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Create/Upload Worksheet Metadata
 */
export const worksheetMetadataSchema = vine.object({
  className: vine.string().trim().minLength(1),
  chapter: vine.string().trim().minLength(2),
  title: vine.string().trim().minLength(2),
  fileUrl: vine.string().optional(),
  fileSize: vine.string().optional(),
});

export const validateWorksheetMetadataCompiler = vine.compile(worksheetMetadataSchema);

export async function validateWorksheetMetadataInput(raw: unknown) {
  try {
    const data = await validateWorksheetMetadataCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
