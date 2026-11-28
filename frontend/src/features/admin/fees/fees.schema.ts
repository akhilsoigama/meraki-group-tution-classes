import { z } from "zod";

export const feePaymentSchema = z.object({
  feeId: z.number().positive("Valid installment ID is required"),
  amountPaid: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Amount must be a positive number"),
  paymentMode: z.enum(["UPI", "CASH"], {
    errorMap: () => ({ message: "Select payment mode (UPI or Cash)" }),
  }),
  transactionId: z.string().optional(),
});

export type FeePaymentFormData = z.infer<typeof feePaymentSchema>;
