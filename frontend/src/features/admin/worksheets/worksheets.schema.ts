import { z } from "zod";

export const worksheetFormSchema = z.object({
  className: z.string().min(1, "Target class is required"),
  chapter: z.string().trim().min(2, "Chapter name must be at least 2 characters"),
  title: z.string().trim().min(3, "Worksheet title must be at least 3 characters"),
});

export type WorksheetFormData = z.infer<typeof worksheetFormSchema>;
