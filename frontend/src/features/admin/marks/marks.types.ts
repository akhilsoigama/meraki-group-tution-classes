export interface TestItem {
  id: number;
  testName: string;
  testType: string;
  subject: string;
  batch: string;
  totalMarks: string;
  testDate: string;
  gradedCount?: number;
}

export interface StudentScoreRow {
  studentId: number;
  name: string;
  rollNo: string;
  batch: string;
  marksObtained: number | "";
  remark: "+" | "-" | "OK" | "AB";
  notes: string;
  isAbsent?: boolean;
}

export const SUBJECT_OPTIONS = [
  "Mathematics",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "Social Science (S.S)",
  "English",
  "Full Syllabus Mock",
];

export const BATCH_OPTIONS = [
  { key: "Batch A", label: "Batch A (MWF)" },
  { key: "Batch B", label: "Batch B (TTS)" },
  { key: "All", label: "All Batches" },
];

/**
 * Timezone-safe DD-MM-YYYY date formatter (Indian Academic Standard)
 */
export const formatDateDMY = (dateStr?: string | null): string => {
  if (!dateStr) return "—";
  const cleanDate = dateStr.split("T")[0];
  const parts = cleanDate.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  }
  return dateStr;
};

/**
 * Formatter for Month tabs (e.g. "2026-11" -> "Nov 2026")
 */
export const formatMonthName = (ym: string): string => {
  if (!ym || ym === "ALL") return "All Months";
  try {
    const [y, m] = ym.split("-");
    const d = new Date(Number(y), Number(m) - 1, 1);
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch {
    return ym;
  }
};
