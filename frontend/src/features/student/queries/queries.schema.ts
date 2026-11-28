import { z } from "zod";

export const createQuerySchema = z.object({
  subject: z.string().min(1, "Please select a subject"),
  chapter: z.string().optional(),
  question: z
    .string()
    .min(10, "Question must be at least 10 characters long")
    .max(1000, "Question cannot exceed 1000 characters"),
});

export type CreateQueryInput = z.infer<typeof createQuerySchema>;
