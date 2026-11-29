/**
 * Auth Domain Model
 * Encapsulates authentication credentials, JWT payloads, and role identities.
 */

export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export interface AuthUserModel {
  id: number;
  name: string;
  phone: string;
  email?: string;
  photoUrl?: string;
  role: Role;
  className?: "9th" | "10th" | "11th" | "12th";
  batch?: string;
  rollNo?: string;
  parentPhone?: string;
  dob?: string;
  address?: string;
}

export interface AuthSessionModel {
  token: string;
  user: AuthUserModel;
  expiresIn: string;
}
