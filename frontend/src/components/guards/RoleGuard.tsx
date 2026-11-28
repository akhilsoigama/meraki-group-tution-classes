import React from "react";
import { Navigate } from "react-router-dom";
import { getSession } from "../../lib/auth";
import { Role } from "@meraki/shared";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: Role[];
}

export default function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { isAuthenticated, user } = getSession();

  // 1. Not logged in -> Redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Logged in, but unauthorized role -> Strict No-Redirect to Forbidden Page
  // Redirect safely to their own home dashboard
  if (!allowedRoles.includes(user.role)) {
    const safeFallback = user.role === "ADMIN" || user.role === "TEACHER" ? "/admin" : "/student";
    return <Navigate to={safeFallback} replace />;
  }

  return <>{children}</>;
}

