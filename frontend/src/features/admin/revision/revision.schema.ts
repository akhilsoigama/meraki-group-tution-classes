import { z } from "zod";

export const createRevisionSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  className: z.string().min(1, "Please select standard"),
  subject: z.string().min(2, "Subject is required"),
  type: z.enum(["FORMULA_SHEET", "MIND_MAP", "SUMMARY"]),
  pages: z.number().min(1, "Pages must be at least 1"),
  fileUrl: z.string().optional(),
});
