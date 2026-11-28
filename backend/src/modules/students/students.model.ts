/**
 * Students Domain Model
 * Encapsulates entity types, domain data transformations, and model aggregates.
 */

export type PaymentPlanType = "1_MONTH" | "2_MONTHS";

export interface StudentEntity {
  id: number;
  userId: number;
  name: string;
  phone: string;
  rollNo: string;
  batch: string;
  schoolName?: string | null;
  dob?: string | null;
  parentPhone?: string | null;
  address?: string | null;
  pincode?: string | null;
  photoUrl?: string | null;
  previousMarks?: string | null;
  dateOfAdmission?: string | null;
  paymentPlan: PaymentPlanType;
  totalCourseFee: string;
  feeDueDay: number;
  createdAt?: string | Date;
}

export interface StudentAttendanceSummary {
  attendancePct: number;
  attendanceTotal: number;
  attendancePresent: number;
}

export interface StudentListItemModel extends StudentEntity, StudentAttendanceSummary {
  className: "9th" | "10th" | "11th" | "12th";
}

/**
 * Domain Transform Helper: Infers class (9th/10th/11th/12th) from batch name string
 */
export function extractClassFromBatch(batch: string): "9th" | "10th" | "11th" | "12th" {
  if (batch.includes("12th")) return "12th";
  if (batch.includes("11th")) return "11th";
  if (batch.includes("9th")) return "9th";
  return "10th";
}

/**
 * Domain Transform Helper: Formats raw DB record into clean StudentListItemModel
 */
export function toStudentListItemModel(
  raw: any,
  attendanceStats?: { total: number; present: number; late: number }
): StudentListItemModel {
  const total = attendanceStats?.total || 0;
  const present = attendanceStats?.present || 0;
  const late = attendanceStats?.late || 0;
  const attendancePct = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;

  return {
    id: raw.id,
    userId: raw.userId,
    name: raw.name,
    phone: raw.phone,
    rollNo: raw.rollNo,
    batch: raw.batch,
    className: extractClassFromBatch(raw.batch || ""),
    schoolName: raw.schoolName || null,
    dob: raw.dob || null,
    parentPhone: raw.parentPhone || null,
    address: raw.address || null,
    paymentPlan: (raw.paymentPlan as PaymentPlanType) || "1_MONTH",
    totalCourseFee: String(raw.totalCourseFee || "10800"),
    feeDueDay: raw.feeDueDay || 5,
    createdAt: raw.createdAt,
    attendancePct,
    attendanceTotal: total,
    attendancePresent: present,
  };
}
