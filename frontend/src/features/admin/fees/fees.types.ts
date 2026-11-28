import { FeeRecord } from "@meraki/shared";

export type PaymentMode = "UPI" | "CASH";
export type FeeFilter = "ALL" | "PAID" | "PENDING" | "REMINDERS";

export interface PaymentFormState {
  feeId: number;
  studentName: string;
  month: string;
  amount: string;
  mode: PaymentMode;
  transactionId: string;
}

/**
 * Format ISO date string into Indian DD-MM-YYYY format (e.g. 2026-11-15 -> 15-11-2026)
 */
export function formatDateDMY(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    const parts = dateStr.split("T")[0].split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day.padStart(2, "0")}-${month.padStart(2, "0")}-${year}`;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${day}-${month}-${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}
