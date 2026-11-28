import { router, publicProcedure, protectedProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { authService } from "./auth.service.js";
import { validateLoginCompiler } from "./auth.validator.js";
import { cacheManager } from "../../core/redis.js";
import { AuthJWTPayload } from "../../types/index.js";

export const authRouter = router({
  // Mutation: Authenticate user & return signed JWT
  login: publicProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ ctx, input }) => {
      try {
        const validated = await validateLoginCompiler.validate(input);
        const user = await authService.authenticateUser(validated.phone, validated.password);
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid phone number or password",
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

        const token = ctx.req.server.jwt.sign(payload, { expiresIn: "24h" });

        return {
          success: true,
          token,
          user: payload,
          expiresIn: "24h",
        };
      } catch (err: any) {
        if (err instanceof TRPCError) throw err;
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Login failed",
          cause: err.messages,
        });
      }
    }),

  // Query: Get currently authenticated user profile
  me: protectedProcedure.query(({ ctx }) => {
    return {
      user: ctx.user,
    };
  }),

  // Mutation: Invalidate session / blacklist token
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    const authHeader = ctx.req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      await cacheManager.blacklistToken(token, 86400);
    }
    return { success: true, message: "Logged out successfully" };
  }),
});
