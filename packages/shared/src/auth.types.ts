export type Role = "ADMIN" | "STUDENT" | "USER" | "TEACHER";

export interface User {
  id: number;
  name: string;
  phone: string;
  role: Role;
  className?: "9th" | "10th" | "11th" | "12th";
  batch?: "Batch A" | "Batch B" | "Both (Batch A & B)" | string;
  rollNo?: string;
  createdAt?: Date | string;
}

export interface AuthJWTPayload {
  id: number;
  name: string;
  phone: string;
  role: Role;
  className?: "9th" | "10th" | "11th" | "12th";
  batch?: "Batch A" | "Batch B" | "Both (Batch A & B)" | string;
  rollNo?: string;
  iat?: number;
  exp?: number;
}

export interface LoginRequestBody {
  phone?: string;
  password?: string;
}
