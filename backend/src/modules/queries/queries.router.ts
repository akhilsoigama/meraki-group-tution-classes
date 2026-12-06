import {
  router,
  protectedProcedure,
  adminProcedure,
  resolveStudentScopeForUser,
} from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { queriesService } from "./queries.service.js";
import { validateCreateQueryCompiler, validateResolveQueryCompiler } from "./queries.validator.js";

export const queriesRouter = router({
  // Query: List all doubt tickets (Students see only their doubts; Admin/Teacher see all)
  list: protectedProcedure
    .input((input: unknown) => (input as { rollNo?: string; className?: string } | undefined) || {})
    .query(async ({ ctx, input }) => {
      if (ctx.user.role === "STUDENT") {
        const scope = await resolveStudentScopeForUser(ctx.user.id);
        return await queriesService.listQueries({
          rollNo: scope?.rollNo || ctx.user.rollNo,
          className: scope?.className || ctx.user.className,
        });
      }
      return await queriesService.listQueries({
        rollNo: input?.rollNo,
        className: input?.className,
      });
    }),

  // Mutation: Submit doubt query
  create: protectedProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ ctx, input }) => {
      try {
        const validated = await validateCreateQueryCompiler.validate(input);
        const scope =
          ctx.user.role === "STUDENT" ? await resolveStudentScopeForUser(ctx.user.id) : null;
        return await queriesService.createQuery({
          ...validated,
          studentName: ctx.user?.name || "Student",
          rollNo: scope?.rollNo || ctx.user?.rollNo || validated.rollNo || "N/A",
          className: scope?.className || ctx.user?.className || validated.className || "10th",
        });
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to submit query",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Resolve query (ADMIN / TEACHER only)
  resolve: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateResolveQueryCompiler.validate(input);
        return await queriesService.resolveQuery(
          validated.queryId,
          validated.reply,
          validated.replyAttachmentUrl
        );
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to resolve query",
          cause: err.messages,
        });
      }
    }),
});
