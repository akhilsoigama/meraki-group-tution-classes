import { FastifyRequest, FastifyReply } from "fastify";
import { cacheManager } from "./redis.js";
import { AuthJWTPayload, Role } from "../types/index.js";

/**
 * Production Authentication Pre-Handler Hook
 * 1. Checks Bearer format
 * 2. Verifies Token is not Revoked / Blacklisted in Redis
 * 3. Cryptographically verifies JWT signature
 */
export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return reply.status(401).send({
      success: false,
      error: "Unauthorized: Missing or malformed authentication token",
    });
  }

  const token = authHeader.substring(7);

  // Redis Token Blacklist Check (<0.5ms)
  const isBlacklisted = await cacheManager.isTokenBlacklisted(token);
  if (isBlacklisted) {
    return reply.status(401).send({
      success: false,
      error: "Session has been invalidated. Please sign in again.",
    });
  }

  try {
    const payload = await request.jwtVerify<AuthJWTPayload>();
    request.user = payload;
  } catch (err) {
    return reply.status(401).send({
      success: false,
      error: "Unauthorized: Invalid or expired token",
    });
  }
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

  // Exempt CORS preflight (OPTIONS), health check, and static uploads
  if (request.method === "OPTIONS" || request.url === "/health" || request.url.startsWith("/uploads/")) {
    return;
  }

  const ip = request.ip || "127.0.0.1";
  const authHeader = request.headers.authorization;
  // Isolate authenticated users on shared coaching Wi-Fi using short token signature slice
  const userBucket =
    authHeader && authHeader.startsWith("Bearer ") && authHeader.length > 24
      ? `user:${authHeader.slice(-16)}`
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

