import {
  router,
  protectedProcedure,
  adminProcedure,
  resolveStudentScopeForUser,
  isItemMatchingStudentScope,
} from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { materialsService } from "./materials.service.js";
import { validateCreateMaterialCompiler } from "./materials.validator.js";

export const materialsRouter = router({
  // Query: List study materials (STUDENT restricted to own batch)
  list: protectedProcedure
    .input((input: unknown) => (input as { subject?: string; batch?: string }) || {})
    .query(async ({ ctx, input }) => {
      if (ctx.user.role === "STUDENT") {
        const scope = await resolveStudentScopeForUser(ctx.user.id);
        if (!scope) return [];
        const list = await materialsService.listMaterials({ subject: input?.subject });
        return list.filter((m) => isItemMatchingStudentScope(m.batch, scope));
      }
      return await materialsService.listMaterials(input);
    }),

  // Mutation: Upload/Publish study material (ADMIN / TEACHER only)
  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateMaterialCompiler.validate(input);
        return await materialsService.createMaterial(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate material data",
          cause: err.messages,
        });
      }
    }),
});
