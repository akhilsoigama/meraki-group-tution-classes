import { StandardOverviewItem, AttendanceSessionSummaryItem, PromotionHistoryEntry } from "@meraki/shared";

export type { StandardOverviewItem, AttendanceSessionSummaryItem, PromotionHistoryEntry };
export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

export interface StudentAttendanceItem {
  id: number;
  name: string;
  rollNo?: string;
  batch?: string;
  currentBatch?: string;
  phone?: string;
  parentPhone?: string;
  email?: string;
  schoolName?: string;
  previousMarks?: string;
  promotionHistory?: PromotionHistoryEntry[];
}

export interface AttendanceRecordEntry {
  status: AttendanceStatus;
  remark: string;
}

export const CLASS_OPTIONS = [
  { value: "ALL", label: "All Classes" },
  { value: "9th", label: "Class 9th" },
  { value: "10th", label: "Class 10th" },
  { value: "11th", label: "Class 11th" },
  { value: "12th", label: "Class 12th" },
];

export const BATCH_OPTIONS = [
  { value: "ALL", label: "All Batches" },
  { value: "Batch A", label: "Batch A (MWF)" },
  { value: "Batch B", label: "Batch B (TTS)" },
];

/**
 * Format ISO date string into Indian DD-MM-YYYY standard (e.g. 2026-11-15 -> 15-11-2026)
 */
export function formatDateDMY(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    const parts = dateStr.split("T")[0].split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      if (year.length === 4 && month.length === 2 && day.length === 2) {
        return `${day}-${month}-${year}`;
      }
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return dateStr;
  }
}
