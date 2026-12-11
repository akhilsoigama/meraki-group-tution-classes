import http from "node:http";
import crypto from "node:crypto";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import {
  AggregatorRegistry,
  Counter,
  Histogram,
  Registry,
  collectDefaultMetrics,
} from "prom-client";

const workerRegistry = new Registry();

collectDefaultMetrics({
  register: workerRegistry,
});

const httpRequestsTotal = new Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests handled by the backend",
  labelNames: ["method", "route", "status_code"] as const,
  registers: [workerRegistry],
});

const httpRequestDurationSeconds = new Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [workerRegistry],
});

const requestStartTimes = new WeakMap<FastifyRequest, bigint>();

function getMetricsSecret(): string | null {
  const secret = process.env.METRICS_SECRET?.trim();
  return secret ? secret : null;
}

function timingSafeMatch(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided);
  const expectedBuf = Buffer.from(expected);
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function extractMetricsToken(headers: http.IncomingHttpHeaders): string | null {
  const authHeader = headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  const customHeader = headers["x-metrics-secret"];
  if (typeof customHeader === "string" && customHeader.trim()) {
    return customHeader.trim();
  }
  return null;
}

function authorizeMetricsHeaders(headers: http.IncomingHttpHeaders): {
  ok: boolean;
  status: number;
  message: string;
} {
  const expectedSecret = getMetricsSecret();
  if (!expectedSecret) {
    return {
      ok: false,
      status: 503,
      message: "Metrics endpoint is disabled (METRICS_SECRET is not configured).",
    };
  }

  const provided = extractMetricsToken(headers);
  if (!provided || !timingSafeMatch(provided, expectedSecret)) {
    return {
      ok: false,
      status: 401,
      message: "Unauthorized: Invalid metrics credentials.",
    };
  }

  return { ok: true, status: 200, message: "OK" };
}

function normalizeRouteLabel(request: FastifyRequest): string {
  const rawPath = (request.routeOptions?.url || request.url || "/").split("?")[0];
  if (rawPath.startsWith("/trpc")) {
    const procPart = rawPath.slice("/trpc".length).replace(/^\/+/, "");
    if (!procPart) return "/trpc";
    if (procPart.includes(",")) return "/trpc/batch";
    return `/trpc/${procPart.split("/")[0]}`;
  }
  if (rawPath.startsWith("/uploads/")) {
    return "/uploads/*";
  }
  return rawPath;
}

function getClusterTopology(): {
  isClusterWorker: boolean;
  workerIndex: number;
  workerCount: number;
  basePort: number;
} {
  const instanceEnv = process.env.NODE_APP_INSTANCE;
  const workerIndex = Number(instanceEnv);
  const isClusterWorker = instanceEnv !== undefined && Number.isInteger(workerIndex) && workerIndex >= 0;
  const workerCount = Math.max(1, Number(process.env.PM2_INSTANCES) || 2);
  const basePort = Number(process.env.METRICS_WORKER_BASE_PORT) || 4100;

  return {
    isClusterWorker,
    workerIndex: isClusterWorker ? workerIndex : 0,
    workerCount,
    basePort,
  };
}

/**
 * Starts a loopback-only (127.0.0.1) internal metrics endpoint per PM2 worker
 * so any cluster worker serving GET /metrics can aggregate all sibling workers
 * via prom-client's AggregatorRegistry.aggregate().
 */
export function startWorkerMetricsServer(): http.Server | null {
  const { isClusterWorker, workerIndex, basePort } = getClusterTopology();
  if (!isClusterWorker) {
    return null;
  }

  const port = basePort + workerIndex;
  const server = http.createServer(async (req, res) => {
    if (req.method !== "GET" || req.url !== "/internal-metrics") {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    const auth = authorizeMetricsHeaders(req.headers);
    if (!auth.ok) {
      res.writeHead(auth.status, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: false, error: auth.message }));
      return;
    }

    try {
      const snapshot = await workerRegistry.getMetricsAsJSON();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(snapshot));
    } catch {
      res.writeHead(500);
      res.end("Internal Error");
    }
  });

  server.on("error", (err) => {
    console.warn(`[Metrics] Loopback worker metrics server warning on 127.0.0.1:${port}:`, err.message);
  });

  server.listen(port, "127.0.0.1");
  return server;
}

async function fetchSiblingMetrics(port: number, secret: string): Promise<object[] | null> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/internal-metrics`, {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(1000),
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as object[];
  } catch {
    return null;
  }
}

async function getAggregatedMetrics(secret: string): Promise<{ body: string; contentType: string }> {
  const { isClusterWorker, workerIndex, workerCount, basePort } = getClusterTopology();

  if (!isClusterWorker) {
    return {
      body: await workerRegistry.metrics(),
      contentType: workerRegistry.contentType,
    };
  }

  const ownSnapshot = await workerRegistry.getMetricsAsJSON();
  const siblingIndices: number[] = [];
  for (let idx = 0; idx < workerCount; idx += 1) {
    if (idx !== workerIndex) {
      siblingIndices.push(idx);
    }
  }

  const siblingSnapshots = await Promise.all(
    siblingIndices.map((idx) => fetchSiblingMetrics(basePort + idx, secret))
  );

  const validSnapshots: Array<object> = [
    ownSnapshot,
    ...siblingSnapshots.filter((snap): snap is object[] => Array.isArray(snap)),
  ];

  const aggregatedRegistry = AggregatorRegistry.aggregate(validSnapshots);
  return {
    body: await aggregatedRegistry.metrics(),
    contentType: aggregatedRegistry.contentType,
  };
}

/**
 * Registers HTTP request timing/counters and the bearer-protected GET /metrics endpoint.
 */
export function registerMetricsPlugin(app: FastifyInstance): void {
  app.addHook("onRequest", async (request: FastifyRequest) => {
    const pathOnly = request.url.split("?")[0];
    if (pathOnly === "/metrics") {
      return;
    }
    requestStartTimes.set(request, process.hrtime.bigint());
  });

  app.addHook("onResponse", async (request: FastifyRequest, reply: FastifyReply) => {
    const startNs = requestStartTimes.get(request);
    if (startNs === undefined) {
      return;
    }

    const durationSec = Number(process.hrtime.bigint() - startNs) / 1e9;
    const labels = {
      method: request.method,
      route: normalizeRouteLabel(request),
      status_code: String(reply.statusCode),
    };

    httpRequestsTotal.inc(labels);
    httpRequestDurationSeconds.observe(labels, durationSec);
  });

  app.get("/metrics", async (request: FastifyRequest, reply: FastifyReply) => {
    const auth = authorizeMetricsHeaders(request.headers);
    if (!auth.ok) {
      return reply.status(auth.status).send({
        success: false,
        error: auth.message,
      });
    }

    const secret = getMetricsSecret() as string;
    const { body, contentType } = await getAggregatedMetrics(secret);
    return reply.header("Content-Type", contentType).send(body);
  });
}
