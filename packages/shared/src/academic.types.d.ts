export type AcademicClass = "9th" | "10th" | "11th" | "12th";
export type AcademicBatch = "Batch A" | "Batch B" | "Both (Batch A & B)";
export interface WorksheetItem {
    id: number | string;
    title: string;
    className: string;
    subject?: string;
    chapter?: string;
    batch?: string;
    fileUrl?: string;
    fileSize?: string;
    createdAt?: string;
}
export interface RevisionNoteItem {
    id: number | string;
    title: string;
    className: string;
    subject: string;
    type?: "FORMULA_SHEET" | "MIND_MAP" | "DOUBT_SUMMARY" | string;
    chapter?: string;
    pages?: number;
    fileUrl?: string;
    fileSize?: string;
    createdAt?: string;
}
export interface TestPaperItem {
    id: number | string;
    testTitle?: string;
    title?: string;
    className: string;
    subject: string;
    testType?: "CT" | "GT" | "Class Test" | "Grand Test" | "Board Model" | string;
    totalMarks?: number;
    durationMinutes?: number;
    scheduledDate?: string;
    status?: "UPCOMING" | "CONDUCTED" | "DRAFT" | string;
    fileUrl?: string;
    fileSize?: string;
    year?: string;
    createdAt?: string;
}
export interface StudyMaterial {
    id: number;
    title: string;
    subject: string;
    batch: string;
    fileUrl: string;
    type: "WORKSHEET" | "SOLUTION" | "NOTES" | "DOUBT";
    hasUnsolvedQues: boolean;
    uploadedAt: string;
}
export interface TestScore {
    id: number;
    testName: string;
    testType: "CT" | "GT";
    subject: string;
    totalMarks: number;
    marksObtained: number;
    remark?: "+" | "-" | "OK";
    notes?: string;
    testDate: string;
}
export interface TimetableGridData {
    schedule?: any;
    lastUpdated?: string;
    MWF?: any[];
    TTS?: any[];
}
//# sourceMappingURL=academic.types.d.ts.map