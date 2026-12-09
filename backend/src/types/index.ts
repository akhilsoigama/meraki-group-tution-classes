// Central TypeScript definitions for Backend
import "@fastify/jwt";

export type Role = "ADMIN" | "STUDENT" | "USER" | "TEACHER";

export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  photoUrl?: string;
  role: Role;
  className?: "9th" | "10th" | "11th" | "12th";
  batch?: "Batch A" | "Batch B" | string;
  rollNo?: string;
  createdAt?: Date;
}

export interface AuthJWTPayload {
  id: number;
  name: string;
  phone: string;
  role: Role;
  sid?: string;
  className?: "9th" | "10th" | "11th" | "12th";
  batch?: "Batch A" | "Batch B" | string;
  rollNo?: string;
  photoUrl?: string;
  email?: string;
  iat?: number;
  exp?: number;
}

export interface LoginRequestBody {
  phone?: string;
  password?: string;
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: AuthJWTPayload;
    user: AuthJWTPayload;
  }
}
