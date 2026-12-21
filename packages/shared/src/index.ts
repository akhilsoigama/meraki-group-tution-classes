// Clean Barrel Exports for @meraki/shared
export * from "./auth.types.js";
export * from "./students.types.js";
export * from "./attendance.types.js";
export * from "./fees.types.js";
export * from "./academic.types.js";
export * from "./marksheets.types.js";
export * from "./operations.types.js";
export * from "./dashboard.types.js";

// Common UI Contracts
export type ViewMode = "card" | "table";

export interface FilterOption {
  key: string;
  label: string;
  count?: number;
}

export interface TableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "left" | "center" | "right" | "start" | "end";
  render?: (item: T) => any;
}

/**
 * Format any date (ISO string, YYYY-MM-DD, or Date object) into Indian DD-MM-YYYY standard.
 * Example: "2026-11-28" -> "28-11-2026"
 */
export function formatDateDMY(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  try {
    if (typeof dateInput === "string") {
      const clean = dateInput.trim();
      if (!clean) return "—";
      const datePart = clean.includes("T") ? clean.split("T")[0] : clean.split(" ")[0];
      const parts = datePart.split("-");
      if (parts.length === 3) {
        const [y, m, d] = parts;
        if (y.length === 4 && m.length === 2 && d.length <= 2) {
          return `${d.padStart(2, "0")}-${m}-${y}`;
        }
      }
    }
    const dt = new Date(dateInput);
    if (isNaN(dt.getTime())) return String(dateInput);
    const day = String(dt.getDate()).padStart(2, "0");
    const month = String(dt.getMonth() + 1).padStart(2, "0");
    const year = dt.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return String(dateInput);
  }
}

