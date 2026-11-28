import { router, publicProcedure, adminProcedure } from "../../trpc/trpc.js";
import { TRPCError } from "@trpc/server";
import { announcementsService } from "./announcements.service.js";
import { validateCreateAnnouncementCompiler } from "./announcements.validator.js";

export const announcementsRouter = router({
  // Query: Get all announcements
  list: publicProcedure.query(async () => {
    return await announcementsService.listAnnouncements();
  }),

  // Mutation: Broadcast new announcement (ADMIN / TEACHER only)
  create: adminProcedure
    .input((raw: unknown) => raw)
    .mutation(async ({ input }) => {
      try {
        const validated = await validateCreateAnnouncementCompiler.validate(input);
        return await announcementsService.createAnnouncement(validated as any);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to validate announcement data",
          cause: err.messages,
        });
      }
    }),

  // Mutation: Update announcement (ADMIN / TEACHER only)
  update: adminProcedure
    .input((raw: any) => {
      const id = Number(raw?.id);
      if (!id || isNaN(id)) throw new TRPCError({ code: "BAD_REQUEST", message: "Announcement ID is required" });
      return { id, data: raw?.data || raw };
    })
    .mutation(async ({ input }) => {
      try {
        return await announcementsService.updateAnnouncement(input.id, input.data);
      } catch (err: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: err.message || "Failed to update announcement",
        });
      }
    }),

  // Mutation: Delete announcement (ADMIN / TEACHER only)
  delete: adminProcedure
    .input((id: unknown) => Number(id))
    .mutation(async ({ input }) => {
      return await announcementsService.deleteAnnouncement(input);
    }),
});
