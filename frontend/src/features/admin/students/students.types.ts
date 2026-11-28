import { StudentItem, StudentFormErrors, formatDateDMY } from "@meraki/shared";

export type { StudentItem, StudentFormErrors };
export { formatDateDMY };

export interface CreateStudentFormData {
  name: string;
  phone: string;
  email?: string;
  rollNo: string;
  batch: string;
  className: string;
  parentPhone?: string;
  schoolName?: string;
  dob?: string;
  address?: string;
  pincode?: string;
  photoUrl?: string;
  previousMarks?: string;
  dateOfAdmission?: string;
  paymentPlan: "1_MONTH" | "2_MONTHS";
  feeDueDay: number;
  status?: "ACTIVE" | "INACTIVE";
}

export interface EditStudentFormData extends Partial<CreateStudentFormData> {
  id: string | number;
}
