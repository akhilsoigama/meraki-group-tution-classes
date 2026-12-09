export type Role = "ADMIN" | "STUDENT" | "USER" | "TEACHER";
export interface User {
    id: number;
    name: string;
    phone: string;
    role: Role;
    className?: "9th" | "10th" | "11th" | "12th";
    batch?: "Batch A" | "Batch B" | "Both (Batch A & B)" | string;
    rollNo?: string;
    email?: string | null;
    photoUrl?: string | null;
    schoolName?: string | null;
    parentPhone?: string | null;
    dob?: string | null;
    address?: string | null;
    paymentPlan?: string | null;
    feeDueDay?: number | null;
    dateOfAdmission?: string | null;
    createdAt?: Date | string;
}
export interface AuthJWTPayload {
    id: number;
    name: string;
    phone: string;
    role: Role;
    sid?: string;
    className?: "9th" | "10th" | "11th" | "12th";
    batch?: "Batch A" | "Batch B" | "Both (Batch A & B)" | string;
    rollNo?: string;
    photoUrl?: string | null;
    email?: string | null;
    iat?: number;
    exp?: number;
}
export interface LoginRequestBody {
    phone?: string;
    password?: string;
}
//# sourceMappingURL=auth.types.d.ts.map