export interface AnnouncementItem {
    id: number | string;
    title: string;
    content: string;
    targetAudience?: string;
    date?: string;
    priority?: "low" | "medium" | "high";
    createdAt?: string;
}
export interface StudentQueryItem {
    id: number;
    studentId: number;
    studentName?: string;
    subject: string;
    query: string;
    solution?: string;
    status: "OPEN" | "RESOLVED";
    createdAt: string;
    resolvedAt?: string;
}
export interface TimetableItem {
    id: number;
    className: string;
    batch: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    subject: string;
    teacherName?: string;
    room?: string;
}
//# sourceMappingURL=operations.types.d.ts.map