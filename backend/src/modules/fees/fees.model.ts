/**
 * Fees Domain Model
 * Encapsulates fee installments, payment statuses, and 3-day automatic due reminder calculations.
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
  lastReminderSentDate?: string | null;
  reminderCount?: number;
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
  lastReminderSentDate?: string | null;
  reminderCount?: number;
  isReminderDue: boolean;
  daysRemaining: number | null;
}

/**
 * Returns current calendar date (YYYY-MM-DD) in Asia/Kolkata (IST) timezone.
 */
export function getTodayISTDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function parseYmdUtcMs(ymdStr: string): number {
  const clean = ymdStr.trim().split("T")[0];
  const [y, m, d] = clean.split("-").map(Number);
  if (y && m && d) {
    return Date.UTC(y, m - 1, d);
  }
  const parsed = new Date(ymdStr);
  return Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/**
 * Domain Helper: Calculates remaining days until fee due date and checks in-app reminder window.
 * Returns isReminderDue = true when status is PENDING and daysRemaining is between -2 and 3
 * (starts 3 days before due date and continues up to 2 days after due date).
 */
export function calculateDueDays(
  dueDateStr?: string | null,
  status?: string
): { daysRemaining: number | null; isReminderDue: boolean } {
  if (!dueDateStr || status !== "PENDING") {
    return { daysRemaining: null, isReminderDue: false };
  }

  const todayUtcMs = parseYmdUtcMs(getTodayISTDateString());
  const dueUtcMs = parseYmdUtcMs(dueDateStr);

  if (!Number.isFinite(todayUtcMs) || !Number.isFinite(dueUtcMs)) {
    return { daysRemaining: null, isReminderDue: false };
  }

  const daysRemaining = Math.round((dueUtcMs - todayUtcMs) / (1000 * 60 * 60 * 24));
  const isReminderDue = daysRemaining <= 3 && daysRemaining >= -2;

  return { daysRemaining, isReminderDue };
}
