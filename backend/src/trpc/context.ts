import { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import { AuthJWTPayload } from "../types/index.js";
import { cacheManager } from "../core/redis.js";

export async function createContext({ req, res }: CreateFastifyContextOptions) {
  let user: AuthJWTPayload | null = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.substring(7);
      const isBlacklisted = await cacheManager.isTokenBlacklisted(token);
      if (!isBlacklisted) {
        user = await req.jwtVerify<AuthJWTPayload>();
      }
    } catch {
      user = null;
    }
  }

  return {
    req,
    res,
    user,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
