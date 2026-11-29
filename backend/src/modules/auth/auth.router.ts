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
          photoUrl: user.photoUrl,
          email: user.email,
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
        if (err?.code === "ACCOUNT_INACTIVE") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: err.message || "Aapka student account deactivated / inactive hai. Kripya coaching administration se sampark karein.",
          });
        }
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

  // Query: Get complete profile details
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await authService.getProfile(ctx.user.id, ctx.user.role);
    return profile || ctx.user;
  }),

  // Mutation: Update profile
  updateProfile: protectedProcedure
    .input((raw: any) => raw)
    .mutation(async ({ ctx, input }) => {
      return await authService.updateProfile(ctx.user.id, input || {}, ctx.user.role);
    }),

  // Mutation: Change password
  changePassword: protectedProcedure
    .input((raw: any) => raw)
    .mutation(async ({ ctx, input }) => {
      const { oldPassword, newPassword } = (input || {}) as { oldPassword: string; newPassword: string };
      if (!oldPassword || !newPassword || newPassword.length < 6) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "New password must be at least 6 characters long",
        });
      }
      return await authService.changePassword(ctx.user.id, oldPassword, newPassword, ctx.user.role);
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
