import { initTRPC, TRPCError } from "@trpc/server";
import { Context } from "./context.js";

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Authentication required to access this procedure",
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "ADMIN" && ctx.user.role !== "TEACHER") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Insufficient permissions. Requires ADMIN or TEACHER role.",
    });
  }
  return next({
    ctx,
  });
});
