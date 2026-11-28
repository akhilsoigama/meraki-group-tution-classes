import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Single Student Attendance Entry
 */
export const attendanceRecordItemSchema = vine.object({
  studentId: vine.number().positive(),
  status: vine.enum(["PRESENT", "ABSENT", "LATE"]),
});

/**
 * Vine Schema: Bulk Attendance Submission
 */
export const bulkAttendanceSchema = vine.object({
  date: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  records: vine.array(attendanceRecordItemSchema).minLength(1),
});

/**
 * High-performance V8-Compiled Vine Validators
 */
export const validateBulkAttendanceCompiler = vine.compile(bulkAttendanceSchema);

export async function validateBulkAttendanceInput(raw: unknown) {
  try {
    const data = await validateBulkAttendanceCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
