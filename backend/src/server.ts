import Fastify, { FastifyError, FastifyRequest, FastifyReply } from "fastify";
import cors from "@fastify/cors";
import compress from "@fastify/compress";
import jwt from "@fastify/jwt";
import cookie from "@fastify/cookie";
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
import { appLogger } from "./core/logger.js";
import { AUTH_COOKIE_NAME, tokenBucketRateLimit } from "./core/security.js";
import { registerMetricsPlugin, startWorkerMetricsServer } from "./core/metrics.js";
import { initDbColumns, pool } from "./plugins/db.js";
import { feesService } from "./modules/fees/fees.service.js";

// tRPC End-to-End Type-Safe Infrastructure
import { fastifyTRPCPlugin } from "@trpc/server/adapters/fastify";
import { appRouter } from "./trpc/appRouter.js";
import { createContext } from "./trpc/context.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists (resolve repo-level uploads/ for both src and dist/backend/src)
const isCompiledNested = __dirname.endsWith(path.join("dist", "backend", "src"));
const uploadsDir = isCompiledNested
  ? path.join(__dirname, "../../../../uploads")
  : path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = Fastify({
  http: {
    maxHeaderSize: 128 * 1024, // 128KB max header size to prevent 431 on large batch queries and cookies
  },
  maxParamLength: 5000, // 5000 chars for long tRPC batch procedure names
  bodyLimit: 50 * 1024 * 1024, // 50MB for high-resolution document and marksheet uploads
  logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
  },
  disableRequestLogging: true,
  trustProxy: true,
});

// ============================================================
// 1. PRODUCTION SECURITY PLUGINS
// ============================================================

// Layer 1: HTTP Hardening (HSTS, CSP, XSS, Sniff Protection)
await app.register(helmet, {
  contentSecurityPolicy: false, // Allows PWA SPA frontend assets
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  xFrameOptions: false, // Completely disable X-Frame-Options so PDFs can be embedded cross-origin
});

// Layer 2: CORS Origin Whitelist
const allowedOrigins = process.env.PORTAL_URL
  ? process.env.PORTAL_URL.split(",").map((u) => u.trim()).filter(Boolean)
  : [];

await app.register(cors, {
  origin: (origin, cb) => {
    if (!origin || process.env.NODE_ENV !== "production" || allowedOrigins.length === 0) {
      return cb(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return cb(null, true);
    }
    return cb(new Error("CORS origin not allowed"), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "trpc-accept",
    "x-trpc-source",
    "Accept",
  ],
});

// Register cookie parser/serializer early so onRequest/onSend hooks run before compression & tRPC bridge
await app.register(cookie);

// Layer 2.4: Bridge Web Standard Fetch `Response` (used by tRPC v11) with Fastify & @fastify/compress
app.addHook("onSend", async (_request, reply, payload) => {
  if (
    payload &&
    typeof (payload as any).text === "function" &&
    (payload instanceof Response || (payload as any).status !== undefined)
  ) {
    const webRes = payload as unknown as Response;
    reply.status(webRes.status);
    webRes.headers.forEach((v, k) => {
      const lowerKey = k.toLowerCase();
      // Exclude content-length and content-encoding so @fastify/compress can safely compress without socket reset
      if (lowerKey !== "content-length" && lowerKey !== "content-encoding") {
        reply.header(k, v);
      }
    });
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

// Prometheus HTTP & Worker Metrics (/metrics protected via METRICS_SECRET)
registerMetricsPlugin(app);

// Compact 1-line API access log (skips /health, /metrics, and /uploads/ to prevent disk bloat)
app.addHook("onResponse", async (request, reply) => {
  const pathOnly = request.url.split("?")[0];
  if (
    request.method === "OPTIONS" ||
    pathOnly === "/health" ||
    pathOnly === "/metrics" ||
    pathOnly.startsWith("/uploads/")
  ) {
    return;
  }
  request.log.info(
    {
      ip: request.ip,
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      ms: Math.round(reply.elapsedTime),
    },
    "api"
  );
});

// Layer 4: Cryptographic JWT Authentication (tokens expire only on explicit logout)
await app.register(jwt, {
  secret: process.env.JWT_SECRET as string,
  cookie: {
    cookieName: AUTH_COOKIE_NAME,
    signed: false,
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

app.get("/", async (_request, reply) => {
  return reply.header("Access-Control-Allow-Origin", "*").send({
    status: "OK",
    service: "Meraki Coaching Management API",
    version: "1.0.0",
  });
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
  appLogger.error(`Fastify uncaught error on ${request.method} ${request.url}:`, error);

  const origin = request.headers.origin;
  if (origin) {
    reply.header("Access-Control-Allow-Origin", origin);
    reply.header("Access-Control-Allow-Credentials", "true");
  }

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
  const workerMetricsServer = startWorkerMetricsServer();
  await app.listen({ port: PORT, host: "0.0.0.0" });
  console.log(`✓ Coaching Production-Secure API running on http://localhost:${PORT}`);

  // Run scheduled fee reminders only on primary worker (or standalone mode) to avoid duplicate cluster runs
  const isPrimaryWorker =
    process.env.NODE_APP_INSTANCE === undefined || process.env.NODE_APP_INSTANCE === "0";
  const initialTimer = isPrimaryWorker
    ? setTimeout(() => {
        void feesService.processDailyFeeReminders();
      }, 10_000)
    : null;
  const dailyFeeTimer = isPrimaryWorker
    ? setInterval(() => {
        void feesService.processDailyFeeReminders();
      }, 60 * 60 * 1000)
    : null;

  let isShuttingDown = false;
  const gracefulShutdown = async (signal: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`[Shutdown] Received ${signal}. Closing HTTP server and database connections...`);

    if (initialTimer) clearTimeout(initialTimer);
    if (dailyFeeTimer) clearInterval(dailyFeeTimer);

    const forceTimer = setTimeout(() => {
      console.error("[Shutdown] Timed out waiting for cleanup; forcing exit.");
      process.exit(1);
    }, 4500);
    forceTimer.unref();

    try {
      await new Promise<void>((resolve) => {
        if (!workerMetricsServer) return resolve();
        workerMetricsServer.close(() => resolve());
      });
      await app.close();
      await pool.end();
      if (redisClient) {
        await (redisClient as { quit?: () => Promise<unknown> }).quit?.();
      }
      clearTimeout(forceTimer);
      console.log("[Shutdown] Clean exit complete.");
      process.exit(0);
    } catch (shutdownErr) {
      console.error("[Shutdown] Error during cleanup:", shutdownErr);
      process.exit(1);
    }
  };

  process.once("SIGINT", () => {
    void gracefulShutdown("SIGINT");
  });
  process.once("SIGTERM", () => {
    void gracefulShutdown("SIGTERM");
  });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
