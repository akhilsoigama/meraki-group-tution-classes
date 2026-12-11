import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { cacheManager } from "./redis.js";
import { authService } from "../modules/auth/auth.service.js";
import { AuthJWTPayload, Role } from "../types/index.js";

export const AUTH_COOKIE_NAME = "coaching_token";

export function getAuthCookieOptions(request: FastifyRequest, maxAgeSeconds?: number) {
  const forwardedProto = String(request.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isHttps = request.protocol === "https" || forwardedProto === "https";

  let isCrossOrigin = false;
  const originHeader = request.headers.origin;
  const hostHeader = String(request.headers["x-forwarded-host"] || request.headers.host || "").trim();
  if (originHeader && hostHeader) {
    try {
      isCrossOrigin = new URL(originHeader).host !== hostHeader;
    } catch {
      isCrossOrigin = false;
    }
  }

  const sameSite: "lax" | "none" = isHttps && isCrossOrigin ? "none" : "lax";

  return {
    httpOnly: true,
    secure: isHttps,
    sameSite,
    path: "/",
    ...(typeof maxAgeSeconds === "number" ? { maxAge: maxAgeSeconds } : {}),
  };
}

/**
 * Extracts JWT from HttpOnly cookie first, falling back to Bearer Authorization header.
 */
export function extractAuthToken(request: FastifyRequest): string | null {
  const cookies = (request as FastifyRequest & { cookies?: Record<string, string | undefined> }).cookies;
  const cookieToken = cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }

  const authHeader = request.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.substring(7).trim();
    if (bearerToken.length > 0) {
      return bearerToken;
    }
  }

  return null;
}

export type AuthFailureReason = "MISSING" | "BLACKLISTED" | "INVALID" | "SESSION_REPLACED";

/**
 * Verifies JWT signature, token blacklist, and single-device session ID for STUDENT accounts.
 */
export async function verifySessionToken(
  jwtVerifier: FastifyInstance["jwt"],
  token: string | null
): Promise<{ user: AuthJWTPayload | null; reason?: AuthFailureReason }> {
  if (!token) {
    return { user: null, reason: "MISSING" };
  }

  const isBlacklisted = await cacheManager.isTokenBlacklisted(token);
  if (isBlacklisted) {
    return { user: null, reason: "BLACKLISTED" };
  }

  let payload: AuthJWTPayload;
  try {
    payload = jwtVerifier.verify<AuthJWTPayload>(token);
  } catch {
    return { user: null, reason: "INVALID" };
  }

  if (payload.role === "STUDENT") {
    if (!payload.sid) {
      return { user: null, reason: "SESSION_REPLACED" };
    }
    const activeSid = await authService.getActiveSessionId(payload.id);
    if (!activeSid || activeSid !== payload.sid) {
      return { user: null, reason: "SESSION_REPLACED" };
    }
  }

  return { user: payload };
}

/**
 * Production Authentication Pre-Handler Hook
 * 1. Extracts token from HttpOnly cookie or Bearer header
 * 2. Verifies Token is not Revoked / Blacklisted
 * 3. Verifies JWT signature and single-device STUDENT session
 */
export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const token = extractAuthToken(request);
  const { user, reason } = await verifySessionToken(request.server.jwt, token);
  if (!user) {
    const message =
      reason === "SESSION_REPLACED"
        ? "Session ended because this student account was signed in on another device."
        : reason === "BLACKLISTED"
          ? "Session has been invalidated. Please sign in again."
          : "Unauthorized: Invalid or expired token";
    return reply.status(401).send({
      success: false,
      error: message,
    });
  }
  request.user = user;
}

/**
 * Role-Based Access Control (RBAC) Guard Hook
 */
export function requireRole(...allowedRoles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as AuthJWTPayload | undefined;
    if (!user || !allowedRoles.includes(user.role)) {
      return reply.status(403).send({
        success: false,
        error: "Forbidden: Insufficient privileges for this resource",
      });
    }
  };
}

/**
 * Redis-Backed Token Bucket Rate Limiting for Auth Endpoints
 * - Capacity: 5 attempts (Max burst allowed)
 * - Refill Rate: 1 token every 15 seconds (0.067/sec)
 */
export async function authRateLimit(request: FastifyRequest, reply: FastifyReply) {
  if (process.env.ENABLE_RATE_LIMIT === "false") {
    return;
  }

  const ip = request.ip || "127.0.0.1";
  const result = await cacheManager.consumeTokenBucket(`login:${ip}`, 5, 0.067);

  reply.header("X-RateLimit-Tokens", result.remainingTokens);

  if (!result.allowed) {
    return reply.status(429).send({
      success: false,
      error: "Too many authentication attempts. Please wait a moment before trying again.",
    });
  }
}

/**
 * Global Token Bucket Rate Limiter
 * - Capacity: 50 tokens (smoothly absorbs burst page loads)
 * - Refill Rate: 15 tokens per second (up to 900 req/min continuous)
 */
export async function tokenBucketRateLimit(request: FastifyRequest, reply: FastifyReply) {
  if (process.env.ENABLE_RATE_LIMIT === "false") {
    return;
  }

  // Exempt CORS preflight (OPTIONS), health check, Prometheus metrics, and static uploads
  if (
    request.method === "OPTIONS" ||
    request.url === "/health" ||
    request.url === "/metrics" ||
    request.url.startsWith("/uploads/")
  ) {
    return;
  }

  const ip = request.ip || "127.0.0.1";
  const token = extractAuthToken(request);
  // Isolate authenticated users on shared coaching Wi-Fi using short token signature slice
  const userBucket =
    token && token.length > 24
      ? `user:${token.slice(-16)}`
      : `ip:${ip}`;
  const result = await cacheManager.consumeTokenBucket(`global:${userBucket}`, 120, 30);

  reply.header("X-RateLimit-Tokens", result.remainingTokens);

  if (!result.allowed) {
    const origin = request.headers.origin;
    if (origin) {
      reply.header("Access-Control-Allow-Origin", origin);
      reply.header("Access-Control-Allow-Credentials", "true");
    }
    return reply.status(429).send({
      success: false,
      statusCode: 429,
      error: "Too Many Requests",
      message: "Rate limit exceeded (Token bucket empty). Please slow down your requests.",
    });
  }
}

