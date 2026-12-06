import vine, { SimpleErrorReporter } from "@vinejs/vine";

/**
 * Configure VineJS with SimpleErrorReporter for clean key-value error maps
 */
vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: Enroll New Student
 */
export const createStudentSchema = vine.object({
  name: vine.string().trim().minLength(3),
  phone: vine.string().trim().regex(/^[6-9]\d{9}$/),
  email: vine.string().trim().email().optional(),
  rollNo: vine.string().trim().maxLength(20),
  batch: vine.string().trim().minLength(1),
  parentPhone: vine.string().trim().regex(/^[6-9]\d{9}$/).optional(),
  schoolName: vine.string().trim().optional(),
  dob: vine.string().optional(),
  address: vine.string().trim().optional(),
  pincode: vine.string().trim().optional(),
  photoUrl: vine.string().trim().optional(),
  previousMarks: vine.string().trim().optional(),
  dateOfAdmission: vine.string().optional(),
  paymentPlan: vine.enum(["1_MONTH", "2_MONTHS"]).optional(),
  totalCourseFee: vine.string().optional(),
  feeDueDay: vine.number().min(1).max(28).optional(),
  status: vine.enum(["ACTIVE", "INACTIVE"]).optional(),
});

/**
 * Vine Schema: Update Student Profile
 */
export const updateStudentSchema = vine.object({
  name: vine.string().trim().minLength(3).optional(),
  phone: vine.string().trim().regex(/^[6-9]\d{9}$/).optional(),
  email: vine.string().trim().email().optional(),
  rollNo: vine.string().trim().maxLength(20).optional(),
  batch: vine.string().trim().optional(),
  parentPhone: vine.string().trim().regex(/^[6-9]\d{9}$/).optional(),
  schoolName: vine.string().trim().optional(),
  dob: vine.string().optional(),
  address: vine.string().trim().optional(),
  pincode: vine.string().trim().optional(),
  photoUrl: vine.string().trim().optional(),
  previousMarks: vine.string().trim().optional(),
  dateOfAdmission: vine.string().optional(),
  paymentPlan: vine.enum(["1_MONTH", "2_MONTHS"]).optional(),
  totalCourseFee: vine.string().optional(),
  feeDueDay: vine.number().min(1).max(28).optional(),
  status: vine.enum(["ACTIVE", "INACTIVE"]).optional(),
});

/**
 * Vine Schema: Promote Student to Next Standard
 */
export const promoteStudentSchema = vine.object({
  studentId: vine.number(),
  targetStandard: vine.enum(["9th", "10th", "11th", "12th", "ALUMNI"]),
  targetBatch: vine.string().trim().minLength(1),
  newRollNo: vine.string().trim().maxLength(20).optional(),
  newCourseFee: vine.string().optional(),
  previousMarks: vine.string().trim().optional(),
  remarks: vine.string().trim().optional(),
});

/**
 * Vine Schema: Bulk Promote Students by Standard
 */
export const bulkPromoteStudentsSchema = vine.object({
  sourceStandard: vine.enum(["9th", "10th", "11th", "12th"]),
  targetStandard: vine.enum(["9th", "10th", "11th", "12th", "ALUMNI"]),
  targetBatchMode: vine.enum(["KEEP", "Batch A", "Batch B"]),
  studentIds: vine.array(vine.number().positive()).minLength(1),
  remarks: vine.string().trim().optional(),
});

/**
 * High-performance V8-Compiled Vine Validators
 */
export const validateCreateStudentCompiler = vine.compile(createStudentSchema);
export const validateUpdateStudentCompiler = vine.compile(updateStudentSchema);
export const validatePromoteStudentCompiler = vine.compile(promoteStudentSchema);
export const validateBulkPromoteStudentsCompiler = vine.compile(bulkPromoteStudentsSchema);

/**
 * Safe execution wrapper returning { isValid, data, errors }
 */
export async function validateCreateStudentInput(raw: unknown) {
  try {
    const data = await validateCreateStudentCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}

export async function validateUpdateStudentInput(raw: unknown) {
  try {
    const data = await validateUpdateStudentCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Validation failed" },
    };
  }
}
