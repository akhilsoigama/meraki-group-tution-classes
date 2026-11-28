import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

export const uploadMarksheetSchema = vine.object({
  studentId: vine.number(),
  title: vine.string().trim().minLength(2),
  examName: vine.string().trim().optional(),
  standard: vine.string().trim().minLength(1),
  academicYear: vine.string().trim().optional(),
  fileUrl: vine.string().minLength(10),
  fileType: vine.string().optional(),
  percentage: vine.string().optional(),
  totalMarks: vine.string().optional(),
  remarks: vine.string().optional(),
});

export const validateUploadMarksheetCompiler = vine.compile(uploadMarksheetSchema);
