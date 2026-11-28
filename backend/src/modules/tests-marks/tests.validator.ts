import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Create New Test
 */
export const createTestSchema = vine.object({
  testName: vine.string().trim().minLength(2),
  testType: vine.enum(["CT", "GT"]),
  subject: vine.string().trim().minLength(2),
  batch: vine.string().trim().minLength(1),
  totalMarks: vine.union([
    vine.union.if((val) => typeof val === "number", vine.number()),
    vine.union.else(vine.string()),
  ]),
  testDate: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

/**
 * Vine Schema: Record Single Student Mark
 */
export const studentMarkItemSchema = vine.object({
  studentId: vine.number().positive(),
  marksObtained: vine
    .union([
      vine.union.if((val) => typeof val === "number", vine.number()),
      vine.union.else(vine.string()),
    ])
    .optional(),
  isAbsent: vine.boolean().optional(),
  remarks: vine.string().optional(),
  remark: vine.string().optional(),
  notes: vine.string().optional(),
});

/**
 * Vine Schema: Bulk Record Test Marks
 */
export const recordMarksSchema = vine.object({
  testId: vine.number().positive(),
  marks: vine.array(studentMarkItemSchema).minLength(1),
});

export const validateCreateTestCompiler = vine.compile(createTestSchema);
export const validateRecordMarksCompiler = vine.compile(recordMarksSchema);

export async function validateCreateTestInput(raw: unknown) {
  try {
    const data = await validateCreateTestCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}

export async function validateRecordMarksInput(raw: unknown) {
  try {
    const data = await validateRecordMarksCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
