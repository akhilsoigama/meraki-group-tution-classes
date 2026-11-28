import { FastifyRequest, FastifyReply } from "fastify";
import { authService } from "./auth.service.js";
import { validateLoginInput } from "./auth.validator.js";
import { cacheManager } from "../../core/redis.js";
import { AuthJWTPayload } from "../../types/index.js";

// POST /api/auth/login
export async function loginHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateLoginInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  const { phone, password } = validation.data;
  const user = await authService.authenticateUser(phone, password);

  if (!user) {
    return reply.status(401).send({
      success: false,
      error: "Invalid phone number or password",
    });
  }

  const payload: AuthJWTPayload = {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    className: user.className,
    batch: user.batch,
    rollNo: user.rollNo,
  };

  const token = request.server.jwt.sign(payload, { expiresIn: "24h" });

  return reply.send({
    success: true,
    token,
    user: payload,
    expiresIn: "24h",
  });
}

// GET /api/auth/me
export async function getMeHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.send({
    success: true,
    user: request.user,
  });
}
export const meHandler = getMeHandler;

// POST /api/auth/logout
export async function logoutHandler(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    await cacheManager.blacklistToken(token, 86400);
  }

  return reply.send({
    success: true,
    message: "Logged out successfully. Token invalidated in Redis cache.",
  });
}
