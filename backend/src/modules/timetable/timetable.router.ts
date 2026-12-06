import {
  router,
  protectedProcedure,
  adminProcedure,
  resolveStudentScopeForUser,
} from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { timetableService } from "./timetable.service.js";
import { validateUpdateTimetableSlotCompiler } from "./timetable.validator.js";

function filterScheduleForStudent(
  schedule: any,
  className: string,
  batchKey: "batchA" | "batchB"
) {
  if (!schedule || typeof schedule !== "object" || !className) return schedule;
  const scopeSlots = (slots: any[] = []) =>
    slots.map((slot) => {
      const classEntry = slot?.classes?.[className];
      return {
        ...slot,
        classes: classEntry
          ? { [className]: { [batchKey]: classEntry[batchKey] } }
          : {},
      };
    });

  return {
    MWF: scopeSlots(Array.isArray(schedule.MWF) ? schedule.MWF : []),
    TTS: scopeSlots(Array.isArray(schedule.TTS) ? schedule.TTS : []),
  };
}

export const timetableRouter = router({
  // Query: Get live institute schedule (STUDENT only receives own class + batch slots)
  get: protectedProcedure.query(async ({ ctx }) => {
    const schedule = await timetableService.getSchedule();
    let scopedSchedule = schedule;

    if (ctx.user.role === "STUDENT") {
      const scope = await resolveStudentScopeForUser(ctx.user.id);
      if (scope && scope.className) {
        scopedSchedule = filterScheduleForStudent(
          schedule,
          scope.className,
          scope.batchKey
        );
      }
    }

    return {
      schedule: scopedSchedule,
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
