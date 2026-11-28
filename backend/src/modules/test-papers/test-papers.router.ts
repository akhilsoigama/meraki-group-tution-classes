import { router, publicProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { testPapersService } from "./test-papers.service.js";
import { validateCreateTestPaperCompiler } from "./test-papers.validator.js";

export const testPapersRouter = router({
  list: publicProcedure.query(async () => {
    return await testPapersService.listPapers();
  }),

  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateTestPaperCompiler.validate(input);
        return await testPapersService.createPaper(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate test paper",
          cause: err.messages,
        });
      }
    }),

  delete: adminProcedure
    .input((input: unknown) => {
      const id = Number(typeof input === "object" && input !== null ? (input as any).id : input);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Valid test paper ID is required" });
      return id;
    })
    .mutation(async ({ input }) => {
      return await testPapersService.deletePaper(input);
    }),
});
