export interface MarksheetItem {
    id: number;
    studentId: number;
    studentName?: string;
    rollNo?: string;
    batch?: string;
    title: string;
    examName?: string;
    standard: string;
    academicYear?: string;
    fileUrl: string;
    fileType?: string;
    percentage?: string;
    totalMarks?: string;
    status: "VERIFIED" | "PENDING";
    remarks?: string;
    uploadedAt: string;
}
export interface UploadMarksheetDTO {
    studentId: number;
    title: string;
    examName?: string;
    standard: string;
    academicYear?: string;
    fileUrl: string;
    fileType?: string;
    percentage?: string;
    totalMarks?: string;
    remarks?: string;
}
//# sourceMappingURL=marksheets.types.d.ts.map