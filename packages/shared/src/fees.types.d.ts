export interface FeeRecord {
    id: number;
    studentId: number;
    studentName?: string;
    rollNo?: string;
    batch?: string;
    parentPhone?: string | null;
    phone?: string | null;
    installmentNo?: number | null;
    month: string;
    dueDate?: string | null;
    paymentDate?: string | null;
    amountDue: number | string;
    amountPaid: number | string;
    status: "PENDING" | "VERIFICATION" | "PAID";
    paymentMode?: "UPI" | "CASH" | string | null;
    transactionId?: string | null;
    receiptUrl?: string | null;
    isReminderDue?: boolean;
    daysRemaining?: number | null;
    lastReminderSentDate?: string | null;
    reminderCount?: number;
}
export interface CollectFeeDTO {
    feeId?: number;
    studentId?: number;
    month?: string;
    amount?: number;
    amountPaid?: number | string;
    paymentMode: "CASH" | "UPI";
    transactionId?: string;
}
export interface SubmitStudentFeePaymentDTO {
    feeId: number;
    transactionId: string;
}
export interface PaymentQrConfig {
    upiId: string;
    payeeName: string;
}
export interface ExpenseRecord {
    id: number | string;
    title: string;
    amount: number;
    category: "Rent" | "Salary" | "Stationery" | "Utilities" | "Marketing" | "Other" | string;
    date: string;
    receiptUrl?: string;
    notes?: string;
}
//# sourceMappingURL=fees.types.d.ts.map