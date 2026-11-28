import { MarksheetItem, UploadMarksheetDTO } from "@meraki/shared";

export type { MarksheetItem, UploadMarksheetDTO };

export function formatMarksheetItem(row: any): MarksheetItem {
  return {
    id: Number(row.id),
    studentId: Number(row.studentId || row.student_id),
    studentName: row.studentName || row.name || undefined,
    rollNo: row.rollNo || row.roll_no || undefined,
    batch: row.batch || undefined,
    title: row.title,
    examName: row.examName || row.exam_name || undefined,
    standard: row.standard,
    academicYear: row.academicYear || row.academic_year || undefined,
    fileUrl: row.fileUrl || row.file_url,
    fileType: row.fileType || row.file_type || "image/jpeg",
    percentage: row.percentage || undefined,
    totalMarks: row.totalMarks || row.total_marks || undefined,
    status: (row.status as "VERIFIED" | "PENDING") || "VERIFIED",
    remarks: row.remarks || undefined,
    uploadedAt: row.uploadedAt ? new Date(row.uploadedAt).toISOString() : new Date().toISOString(),
  };
}
