import { z } from "zod";

export const createTestSchema = z.object({
  testName: z.string().min(2, "Test title must be at least 2 characters").max(100),
  testType: z.enum(["CT", "GT"]),
  subject: z.string().min(1, "Subject is required"),
  batch: z.string().min(1, "Batch is required"),
  totalMarks: z.coerce.number().positive("Total marks must be a positive number"),
  testDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
});

export const recordScoreSchema = z.object({
  studentId: z.number(),
  marksObtained: z.union([z.number(), z.literal("")]),
  isAbsent: z.boolean().optional(),
  remark: z.enum(["+", "-", "OK", "AB"]).optional(),
  notes: z.string().optional(),
});

export type CreateTestInput = z.infer<typeof createTestSchema>;
export type RecordScoreInput = z.infer<typeof recordScoreSchema>;
