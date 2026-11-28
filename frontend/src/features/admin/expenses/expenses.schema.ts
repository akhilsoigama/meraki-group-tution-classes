import { z } from "zod";

export const createExpenseSchema = z.object({
  title: z.string().min(2, "Expense title must be at least 2 characters"),
  amount: z.number().positive("Amount must be greater than 0"),
  category: z.string(),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  paymentMode: z.string().optional(),
  vendorName: z.string().optional(),
  receiptUrl: z.string().optional(),
});
