export * from "./auth.types.js";
export * from "./students.types.js";
export * from "./attendance.types.js";
export * from "./fees.types.js";
export * from "./academic.types.js";
export * from "./marksheets.types.js";
export * from "./operations.types.js";
export * from "./dashboard.types.js";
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
export declare function formatDateDMY(dateInput?: string | Date | null): string;
//# sourceMappingURL=index.d.ts.map