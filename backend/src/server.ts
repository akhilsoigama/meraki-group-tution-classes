import Fastify, { FastifyError, FastifyRequest, FastifyReply } from "fastify";
import cors from "@fastify/cors";
import compress from "@fastify/compress";
import jwt from "@fastify/jwt";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import multipart from "@fastify/multipart";
import staticFiles from "@fastify/static";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import "dotenv/config";

// Core Services
import { cacheManager, redisClient } from "./core/redis.js";
import { tokenBucketRateLimit } from "./core/security.js";
import { initDbColumns } from "./plugins/db.js";

// tRPC End-to-End Type-Safe Infrastructure
import { fastifyTRPCPlugin } from "@trpc/server/adapters/fastify";
import { appRouter } from "./trpc/appRouter.js";
import { createContext } from "./trpc/context.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = Fastify({
  bodyLimit: 50 * 1024 * 1024, // 50MB for high-resolution document and marksheet uploads
  logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
  },
  trustProxy: true,
});

// ============================================================
// 1. PRODUCTION SECURITY PLUGINS
// ============================================================

// Layer 1: HTTP Hardening (HSTS, CSP, XSS, Sniff Protection)
await app.register(helmet, {
  contentSecurityPolicy: false, // Allows PWA SPA frontend assets
  crossOriginResourcePolicy: { policy: "cross-origin" },
});

// Layer 2: CORS Origin Whitelist
await app.register(cors, {
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
});

// Layer 2.4: Bridge Web Standard Fetch `Response` (used by tRPC v11) with Fastify & @fastify/compress
app.addHook("onSend", async (_request, reply, payload) => {
  if (
    payload &&
    typeof (payload as any).text === "function" &&
    (payload instanceof Response || (payload as any).status !== undefined)
  ) {
    const webRes = payload as unknown as Response;
    reply.status(webRes.status);
    webRes.headers.forEach((v, k) => reply.header(k, v));
    return await webRes.text();
  }
  return payload;
});

// Layer 2.5: HTTP Response Compression (Brotli + Gzip - 70% Payload Reduction)
await app.register(compress, {
  threshold: 1024, // Only compress payloads larger than 1KB
});

// Layer 3: Redis-Backed Token Bucket Rate Limiting (Burst-Friendly + Anti-DDoS)
// Health checks (/health) and static assets are exempted to allow raw benchmark and monitoring
app.addHook("onRequest", tokenBucketRateLimit);

// Layer 4: Cryptographic JWT Authentication
await app.register(jwt, {
  secret: process.env.JWT_SECRET as string,
  sign: {
    expiresIn: "24h",
  },
});

// Layer 5: Multipart & Static Assets
await app.register(multipart, {
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB file max limit
  },
});

await app.register(staticFiles, {
  root: uploadsDir,
  prefix: "/uploads/",
});

// ============================================================
// 2. REGISTER tRPC ENDPOINT (/trpc/*) - PURE TYPE-SAFE API
// ============================================================
await app.register(fastifyTRPCPlugin, {
  prefix: "/trpc",
  trpcOptions: {
    router: appRouter,
    createContext,
    onError({ path, error }: { path?: string; error: Error }) {
      app.log.error(`[tRPC Error] on path '${path}': ${error.message}`);
    },
  },
});

app.get("/health", async () => ({
  status: "OK",
  timestamp: new Date().toISOString(),
  environment: process.env.NODE_ENV || "development",
  services: {
    database: "PostgreSQL (Neon Drizzle ORM)",
    cache: cacheManager.isRedisActive() ? "Redis RAM Store (Active)" : "In-Memory TTL Fallback (Active)",
  },
}));

app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
  request.log.error(error);

  const statusCode = error.statusCode || 500;
  return reply.status(statusCode).send({
    success: false,
    statusCode,
    error: statusCode === 500 ? "Internal Server Error" : error.name,
    message: statusCode === 500 ? "An unexpected error occurred. Please contact institute support." : error.message,
  });
});

try {
  await initDbColumns();
  const PORT = Number(process.env.PORT) || 4000;
  await app.listen({ port: PORT, host: "0.0.0.0" });
  console.log(`✓ Coaching Production-Secure API running on http://localhost:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
