import { router, publicProcedure, protectedProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { authService } from "./auth.service.js";
import {
  validateLoginCompiler,
  validateForgotPasswordRequestCompiler,
  validateResetPasswordOtpCompiler,
} from "./auth.validator.js";
import { cacheManager } from "../../core/redis.js";
import { AUTH_COOKIE_NAME, extractAuthToken, getAuthCookieOptions } from "../../core/security.js";
import { AuthJWTPayload } from "../../types/index.js";

function extractAuthErrorMessage(err: any, fallback: string): string {
  if (Array.isArray(err?.messages) && err.messages.length > 0 && err.messages[0]?.message) {
    return err.messages[0].message;
  }
  if (err?.message && typeof err.message === "string" && err.message.trim().length > 0) {
    return err.message;
  }
  if (Array.isArray(err?.errors) && err.errors.length > 0 && err.errors[0]?.message) {
    return err.errors[0].message;
  }
  return fallback;
}

export const authRouter = router({
  // Mutation: Authenticate user & return signed JWT
  login: publicProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ ctx, input }) => {
      try {
        if (process.env.ENABLE_RATE_LIMIT !== "false") {
          const ip = ctx.req.ip || "127.0.0.1";
          const rateRes = await cacheManager.consumeTokenBucket(`login:${ip}`, 5, 0.067);
          if (!rateRes.allowed) {
            throw new TRPCError({
              code: "TOO_MANY_REQUESTS",
              message: "Too many login attempts. Please wait a moment before trying again.",
            });
          }
        }

        const validated = await validateLoginCompiler.validate(input);
        const user = await authService.authenticateUser(validated.phone, validated.password);
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid phone number or password",
          });
        }

        // Exclude massive base64 image strings from JWT token payload to prevent HTTP 431 Header Overflow
        const safeJwtPhotoUrl =
          user.photoUrl && !user.photoUrl.startsWith("data:")
            ? user.photoUrl
            : undefined;

        const sid = user.role === "STUDENT" ? await authService.createActiveSession(user.id) : undefined;

        const payload: AuthJWTPayload = {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          ...(sid ? { sid } : {}),
          className: user.className,
          batch: user.batch,
          rollNo: user.rollNo,
          photoUrl: safeJwtPhotoUrl,
          email: user.email,
        };

        // Tokens remain valid until explicit logout (no automatic time-based expiration)
        const token = ctx.req.server.jwt.sign(payload);
        const rememberMe = validated.rememberMe ?? true;
        const thirtyDaysSeconds = 60 * 60 * 24 * 30;

        ctx.res.setCookie(
          AUTH_COOKIE_NAME,
          token,
          getAuthCookieOptions(ctx.req, rememberMe ? thirtyDaysSeconds : undefined)
        );

        const { sid: _hiddenSid, ...publicUser } = payload;
        return {
          success: true,
          user: {
            ...publicUser,
            photoUrl: user.photoUrl,
          },
          expiresIn: null,
        };
      } catch (err: any) {
        if (err instanceof TRPCError) throw err;
        if (err?.code === "ACCOUNT_INACTIVE") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              err.message ||
              "Your student account is inactive. Please contact coaching administration.",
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

  // Mutation: Invalidate session / blacklist token and clear HttpOnly cookie
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.user.role === "STUDENT") {
      await authService.clearActiveSession(ctx.user.id);
    }
    const token = extractAuthToken(ctx.req);
    if (token) {
      await cacheManager.blacklistToken(token, 315360000);
    }
    ctx.res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions(ctx.req));
    return { success: true, message: "Logged out successfully" };
  }),

  // Mutation: Request 6-digit password reset OTP on registered email
  requestPasswordReset: publicProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ ctx, input }) => {
      try {
        const validated = await validateForgotPasswordRequestCompiler.validate(input);
        if (process.env.ENABLE_RATE_LIMIT !== "false") {
          const ip = ctx.req.ip || "127.0.0.1";
          const rateRes = await cacheManager.consumeTokenBucket(
            `pwd_req:${ip}:${validated.phone}`,
            3,
            0.01
          );
          if (!rateRes.allowed) {
            throw new TRPCError({
              code: "TOO_MANY_REQUESTS",
              message: "Too many OTP requests. Please try again in a few minutes.",
            });
          }
        }
        return await authService.requestPasswordReset(validated.phone);
      } catch (err: any) {
        if (err instanceof TRPCError) throw err;
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: extractAuthErrorMessage(err, "Failed to process password reset request"),
        });
      }
    }),

  // Mutation: Verify 6-digit OTP and set new password
  resetPasswordWithOtp: publicProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ ctx, input }) => {
      try {
        const validated = await validateResetPasswordOtpCompiler.validate(input);
        if (process.env.ENABLE_RATE_LIMIT !== "false") {
          const ip = ctx.req.ip || "127.0.0.1";
          const rateRes = await cacheManager.consumeTokenBucket(
            `pwd_verify:${ip}:${validated.phone}`,
            5,
            0.03
          );
          if (!rateRes.allowed) {
            throw new TRPCError({
              code: "TOO_MANY_REQUESTS",
              message: "Too many verification attempts. Please wait a few minutes.",
            });
          }
        }
        return await authService.resetPasswordWithOtp(
          validated.phone,
          validated.otp,
          validated.newPassword
        );
      } catch (err: any) {
        if (err instanceof TRPCError) throw err;
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: extractAuthErrorMessage(err, "Failed to reset password"),
        });
      }
    }),
});
