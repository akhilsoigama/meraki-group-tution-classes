import { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import { AuthJWTPayload } from "../types/index.js";

export async function createContext({ req, res }: CreateFastifyContextOptions) {
  let user: AuthJWTPayload | null = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      user = await req.jwtVerify<AuthJWTPayload>();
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
