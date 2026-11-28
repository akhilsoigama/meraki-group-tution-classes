/**
 * Fees Domain Model
 * Encapsulates fee installments, payment statuses, and 3-day WhatsApp reminder calculations.
 */

export type FeePaymentMode = "UPI" | "CASH";
export type FeeStatus = "PAID" | "PENDING";

export interface FeeEntity {
  id: number;
  studentId: number;
  month: string;
  amountDue: string;
  amountPaid: string;
  paymentMode?: FeePaymentMode | null;
  transactionId?: string | null;
  status: FeeStatus;
  dueDate?: string | null;
  paymentDate?: string | null;
  createdAt?: string | Date;
}

export interface FeeListItemModel {
  id: number;
  studentId: number;
  studentName: string;
  rollNo: string;
  parentPhone?: string | null;
  month: string;
  amountDue: string;
  amountPaid: string;
  paymentMode?: FeePaymentMode | null;
  transactionId?: string | null;
  status: FeeStatus;
  dueDate?: string | null;
  paymentDate?: string | null;
  isReminderDue: boolean;
  daysRemaining: number | null;
}

export interface FeeReminderDetailsModel {
  feeId: number;
  studentName: string;
  month: string;
  amountDue: string;
  dueDate?: string | null;
  recipientPhone: string;
  message: string;
  whatsappUrl: string;
}

/**
 * Domain Helper: Calculates remaining days until fee due date and checks 3-day reminder alert threshold
 */
export function calculateDueDays(dueDateStr?: string | null, status?: string): { daysRemaining: number | null; isReminderDue: boolean } {
  if (!dueDateStr || status !== "PENDING") {
    return { daysRemaining: null, isReminderDue: false };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const isReminderDue = daysRemaining <= 3;

  return { daysRemaining, isReminderDue };
}
