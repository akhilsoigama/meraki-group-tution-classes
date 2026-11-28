import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Update Timetable Slot Cell
 */
export const updateTimetableSlotSchema = vine.object({
  dayCycle: vine.enum(["MWF", "TTS"]),
  slotIndex: vine.number().min(0).max(10),
  className: vine.enum(["9th", "10th", "11th", "12th"]),
  batch: vine.enum(["batchA", "batchB"]),
  subject: vine.string().trim().minLength(1),
  time: vine.string().optional(),
});

export const validateUpdateTimetableSlotCompiler = vine.compile(updateTimetableSlotSchema);

export async function validateUpdateTimetableSlotInput(raw: unknown) {
  try {
    const data = await validateUpdateTimetableSlotCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
