import { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import { AuthFailureReason, extractAuthToken, verifySessionToken } from "../core/security.js";

export async function createContext({ req, res }: CreateFastifyContextOptions) {
  const token = extractAuthToken(req);
  const { user, reason } = await verifySessionToken(req.server.jwt, token);

  return {
    req,
    res,
    user,
    authFailureReason: reason as AuthFailureReason | undefined,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
