/**
 * Attendance Domain Model
 * Encapsulates attendance statuses, daily logs, and aggregate metrics.
 */

export type AttendanceStatusType = "PRESENT" | "ABSENT" | "LATE";

export interface AttendanceRecordEntity {
  id: number;
  studentId: number;
  date: string;
  status: AttendanceStatusType;
  remarks?: string | null;
  createdAt?: string | Date;
}

export interface StudentAttendanceRowModel {
  id: number;
  studentId: number;
  studentName: string;
  rollNo: string;
  phone: string;
  parentPhone?: string | null;
  batch: string;
  date: string;
  status: AttendanceStatusType;
}

export interface StudentAttendanceSummaryModel {
  total: number;
  present: number;
  absent: number;
  late: number;
  attendancePct: number;
  logs: AttendanceRecordEntity[];
}

export function calculateAttendancePercentage(present: number, late: number, total: number): number {
  if (!total || total <= 0) return 100;
  return Math.round(((present + late * 0.5) / total) * 100);
}
