export interface StudentProfile {
    id: number;
    userId: number;
    name: string;
    phone: string;
    email?: string;
    rollNo: string;
    batch: string;
    className?: string;
    schoolName?: string;
    dob?: string;
    parentPhone?: string;
    address?: string;
    pincode?: string;
    photoUrl?: string;
    previousMarks?: string;
    dateOfAdmission?: string;
    paymentPlan?: "1_MONTH" | "2_MONTHS";
    totalCourseFee?: number | string;
    feeDueDay?: number;
    attendancePct?: number;
    status?: "ACTIVE" | "INACTIVE";
}
export interface StudentItem {
    id: string | number;
    name: string;
    rollNo: string;
    phone: string;
    email?: string;
    batch: string;
    className?: string;
    parentPhone?: string;
    schoolName?: string;
    dob?: string;
    address?: string;
    pincode?: string;
    photoUrl?: string;
    previousMarks?: string;
    dateOfAdmission?: string;
    paymentPlan?: "1_MONTH" | "2_MONTHS";
    totalCourseFee?: number | string;
    feeDueDay?: number;
    attendancePct?: number;
    feeStatus?: "PAID" | "PENDING";
    pendingAmount?: number;
    status?: "ACTIVE" | "INACTIVE";
}
export interface StudentFormErrors {
    name?: string;
    phone?: string;
    email?: string;
    rollNo?: string;
    className?: string;
    batch?: string;
    parentPhone?: string;
}
export interface CreateStudentDTO {
    name: string;
    phone: string;
    email?: string;
    rollNo: string;
    batch: string;
    parentPhone?: string;
    schoolName?: string;
    dob?: string;
    address?: string;
    pincode?: string;
    photoUrl?: string;
    previousMarks?: string;
    dateOfAdmission?: string;
    paymentPlan?: "1_MONTH" | "2_MONTHS";
    totalCourseFee?: number | string;
    feeDueDay?: number;
    status?: "ACTIVE" | "INACTIVE";
}
export interface UpdateStudentDTO {
    name?: string;
    phone?: string;
    email?: string;
    rollNo?: string;
    batch?: string;
    parentPhone?: string;
    schoolName?: string;
    dob?: string;
    address?: string;
    pincode?: string;
    photoUrl?: string;
    previousMarks?: string;
    dateOfAdmission?: string;
    paymentPlan?: "1_MONTH" | "2_MONTHS";
    feeDueDay?: number;
    status?: "ACTIVE" | "INACTIVE";
}
//# sourceMappingURL=students.types.d.ts.map