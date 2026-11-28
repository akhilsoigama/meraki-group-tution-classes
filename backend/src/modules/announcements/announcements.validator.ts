import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Broadcast Announcement
 */
export const createAnnouncementSchema = vine.object({
  title: vine.string().trim().minLength(3),
  message: vine.string().trim().minLength(3),
  type: vine.enum(["HOLIDAY", "CELEBRATION", "GENERAL", "EXAM_ALERT"]),
  imageUrl: vine.string().optional(),
});

export const validateCreateAnnouncementCompiler = vine.compile(createAnnouncementSchema);

export async function validateCreateAnnouncementInput(raw: unknown) {
  try {
    const data = await validateCreateAnnouncementCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
