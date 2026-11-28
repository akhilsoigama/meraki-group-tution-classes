import { router, publicProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { materialsService } from "./materials.service.js";
import { validateCreateMaterialCompiler } from "./materials.validator.js";

export const materialsRouter = router({
  // Query: List study materials
  list: publicProcedure
    .input((input: unknown) => (input as { subject?: string; batch?: string }) || {})
    .query(async ({ input }) => {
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
