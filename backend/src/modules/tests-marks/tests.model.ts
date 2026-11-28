/**
 * Tests & Marks Domain Model
 * Encapsulates Chapter Tests (CT), Grand Tests (GT), marks distribution, and student rank scoring.
 */

export type TestType = "CT" | "GT";

export interface TestEntity {
  id: number;
  testName: string;
  testType: TestType;
  subject: string;
  batch: string;
  totalMarks: string;
  testDate: string;
  gradedCount?: number;
  createdAt?: string | Date;
}

export interface TestMarkEntity {
  id: number;
  testId: number;
  studentId: number;
  marksObtained: string;
  isAbsent: boolean;
  remarks?: string | null;
  createdAt?: string | Date;
}

export interface StudentMarkRowModel {
  studentId: number;
  studentName: string;
  rollNo: string;
  marksObtained: string | null;
  isAbsent: boolean;
  percentage?: number;
  grade?: string;
  batch?: string;
  remark?: string | null;
  notes?: string | null;
}

export function calculateGrade(marks: number, total: number): string {
  if (total <= 0) return "N/A";
  const pct = (marks / total) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}
