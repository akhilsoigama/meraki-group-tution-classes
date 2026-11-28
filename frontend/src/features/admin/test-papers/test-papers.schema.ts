import { z } from "zod";

export const createTestPaperSchema = z.object({
  testTitle: z.string().min(3, "Test title must be at least 3 characters"),
  testType: z.enum(["CT", "GT"]),
  className: z.string().min(1, "Please select standard"),
  subject: z.string().min(2, "Subject is required"),
  totalMarks: z.number().min(1, "Total marks must be positive"),
  durationMinutes: z.number().min(1, "Duration must be at least 1 minute"),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED"]).optional(),
  fileUrl: z.string().optional(),
});
