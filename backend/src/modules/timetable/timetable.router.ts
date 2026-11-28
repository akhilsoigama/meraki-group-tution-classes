import { router, publicProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { timetableService } from "./timetable.service.js";
import { validateUpdateTimetableSlotCompiler } from "./timetable.validator.js";

export const timetableRouter = router({
  // Query: Get live institute schedule
  get: publicProcedure.query(async () => {
    return {
      schedule: await timetableService.getSchedule(),
      lastUpdated: new Date().toISOString(),
    };
  }),

  // Mutation: Update schedule slot (ADMIN / TEACHER only)
  updateSlot: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateUpdateTimetableSlotCompiler.validate(input);
        return await timetableService.updateSlot(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to update timetable slot",
          cause: err.messages,
        });
      }
    }),
});
