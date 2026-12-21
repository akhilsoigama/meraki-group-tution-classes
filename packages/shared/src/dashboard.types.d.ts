import { StandardOverviewItem } from "./attendance.types.js";
export interface DashboardStudentStats {
    total: number;
    activeCount: number;
    inactiveCount: number;
    batchA: number;
    batchB: number;
    classCounts: Record<string, number>;
}
export interface DashboardAttendanceStats {
    items: StandardOverviewItem[];
    activeCount: number;
    markedCount: number;
    unmarkedStandards: StandardOverviewItem[];
    isHoliday: boolean;
    holidayReason: string;
    totalPresent: number;
    totalAbsent: number;
}
export interface DashboardRecentExpense {
    id: number | string;
    title: string;
    amount: string | number;
}
export interface DashboardFinanceStats {
    collected: number;
    pendingDues: number;
    paidCount: number;
    pendingCount: number;
    verificationCount: number;
    reminderDueCount: number;
    totalPendingRecords: number;
    totalExpenses: number;
    expenseEntries: number;
    netBalance: number;
    recentExpenses: DashboardRecentExpense[];
}
export interface DashboardPendingDoubt {
    id: number | string;
    studentName?: string;
    rollNo?: string;
    subject: string;
    question: string;
}
export interface DashboardDoubtStats {
    total: number;
    pendingCount: number;
    resolvedCount: number;
    pendingQueue: DashboardPendingDoubt[];
}
export interface DashboardRecentAnnouncement {
    id: number | string;
    title: string;
    date?: string;
    createdAt?: string | Date;
    type?: string;
}
export interface DashboardRecentTest {
    id: number | string;
    testName: string;
    subject: string;
    batch: string;
    testDate: string;
    testType: string;
    totalMarks: number;
}
export interface AdminDashboardSummary {
    studentStats: DashboardStudentStats;
    attendanceStats: DashboardAttendanceStats;
    financeStats: DashboardFinanceStats;
    doubtStats: DashboardDoubtStats;
    timetableData: {
        MWF?: any[];
        TTS?: any[];
    };
    announcementsTotal: number;
    recentAnnouncements: DashboardRecentAnnouncement[];
    testsTotal: number;
    recentTests: DashboardRecentTest[];
}
//# sourceMappingURL=dashboard.types.d.ts.map