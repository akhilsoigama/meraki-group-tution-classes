/**
 * Test Papers Domain Model
 * Encapsulates mock exam question papers, scheduled timings, and test paper archives.
 */

export interface TestPaperEntity {
  id: number;
  testTitle: string;
  testType: "CT" | "GT";
  className: string;
  subject: string;
  totalMarks: number;
  durationMinutes: number;
  scheduledDate: string;
  status: "UPCOMING" | "ONGOING" | "COMPLETED";
  fileUrl?: string | null;
}
