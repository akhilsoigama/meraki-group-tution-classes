export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";
export interface AttendanceRecord {
    id: number;
    studentId: number;
    studentName?: string;
    rollNo?: string;
    batch?: string;
    currentBatch?: string;
    slot?: string;
    topicCovered?: string;
    date: string;
    status: AttendanceStatus;
    remark?: string;
}
export interface RecordBulkAttendanceDTO {
    date: string;
    slot?: string;
    topicCovered?: string;
    records: Array<{
        studentId: number;
        status: AttendanceStatus;
        remark?: string;
    }>;
}
export interface StudentAttendanceSummary {
    totalClasses: number;
    present: number;
    late: number;
    absent: number;
    rate: string;
    logs: AttendanceRecord[];
}
export interface StandardOverviewItem {
    standard: string;
    label: string;
    enrolledCount: number;
    todayMarked: boolean;
    todayPresent: number;
    todayAbsent: number;
    todayRate: string;
    isHoliday?: boolean;
    holidayReason?: string;
}
export interface AttendanceSessionSummaryItem {
    date: string;
    batch: string;
    totalMarked: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    rate: string;
}
//# sourceMappingURL=attendance.types.d.ts.map