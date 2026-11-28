import { z } from "zod";

export const studentFormSchema = z.object({
  name: z.string().trim().min(3, "Student name must be at least 3 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Must be a valid 10-digit Indian mobile number"),
  email: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), "Invalid email address"),
  rollNo: z
    .string()
    .trim()
    .min(1, "Roll number is required")
    .max(20, "Roll number cannot exceed 20 characters"),
  batch: z.string().trim().min(1, "Batch allocation is required"),
  schoolName: z.string().trim().optional(),
  parentPhone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[6-9]\d{9}$/.test(val), "Parent phone must be a valid 10-digit mobile"),
  dob: z.string().optional(),
  address: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  photoUrl: z.string().trim().optional(),
  previousMarks: z.string().trim().optional(),
  dateOfAdmission: z.string().optional(),
  paymentPlan: z.enum(["1_MONTH", "2_MONTHS"]).default("1_MONTH"),
  totalCourseFee: z.string().default("10800"),
  feeDueDay: z.number().min(1).max(28).default(5),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});

export type StudentFormSchemaType = z.infer<typeof studentFormSchema>;
