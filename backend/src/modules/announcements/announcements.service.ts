import { desc, eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { announcementsTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { AnnouncementEntity, AnnouncementType } from "./announcements.model.js";

export class AnnouncementsService {
  async listAnnouncements(): Promise<AnnouncementEntity[]> {
    const cacheKey = "coaching:announcements:all";

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const rows = await db
            .select()
            .from(announcementsTable)
            .orderBy(desc(announcementsTable.id));
          return (rows || []) as AnnouncementEntity[];
        } catch (err) {
          appLogger.error("AnnouncementsService.listAnnouncements error", err);
          return [];
        }
      },
      600
    );
  }

  async createAnnouncement(data: {
    title: string;
    message: string;
    type: AnnouncementType;
    imageUrl?: string;
  }): Promise<AnnouncementEntity> {
    try {
      const savedImageUrl = data.imageUrl
        ? await saveBase64File(data.imageUrl, "announcements", "notice")
        : undefined;
      const [record] = await db
        .insert(announcementsTable)
        .values({
          title: data.title,
          message: data.message,
          type: data.type,
          imageUrl: savedImageUrl,
        })
        .returning();

      await cacheManager.del("coaching:announcements:all");
      appLogger.info(`Broadcasted announcement '${data.title}' [${data.type}]`);
      return record as AnnouncementEntity;
    } catch (err) {
      appLogger.error("AnnouncementsService.createAnnouncement error", err);
      throw err;
    }
  }

  async updateAnnouncement(
    id: number,
    data: {
      title?: string;
      message?: string;
      type?: AnnouncementType;
      imageUrl?: string;
    }
  ): Promise<AnnouncementEntity> {
    try {
      let nextImageUrl: string | null | undefined = data.imageUrl;
      if (data.imageUrl && data.imageUrl.startsWith("data:")) {
        const [existing] = await db
          .select({ imageUrl: announcementsTable.imageUrl })
          .from(announcementsTable)
          .where(eq(announcementsTable.id, id))
          .limit(1);
        if (existing?.imageUrl) {
          deletePhysicalFile(existing.imageUrl);
        }
        nextImageUrl = await saveBase64File(data.imageUrl, "announcements", "notice");
      }

      const [updated] = await db
        .update(announcementsTable)
        .set({
          ...(data.title ? { title: data.title } : {}),
          ...(data.message ? { message: data.message } : {}),
          ...(data.type ? { type: data.type } : {}),
          ...(nextImageUrl !== undefined ? { imageUrl: nextImageUrl } : {}),
        })
        .where(eq(announcementsTable.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Announcement with ID ${id} not found`);
      }

      await cacheManager.del("coaching:announcements:all");
      appLogger.info(`Updated announcement ID ${id}`);
      return updated as AnnouncementEntity;
    } catch (err) {
      appLogger.error("AnnouncementsService.updateAnnouncement error", err);
      throw err;
    }
  }

  async deleteAnnouncement(id: number): Promise<boolean> {
    try {
      const [existing] = await db
        .select({ imageUrl: announcementsTable.imageUrl })
        .from(announcementsTable)
        .where(eq(announcementsTable.id, id))
        .limit(1);
      if (existing?.imageUrl) {
        deletePhysicalFile(existing.imageUrl);
      }

      await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
      await cacheManager.del("coaching:announcements:all");
      appLogger.info(`Deleted announcement ID ${id}`);
      return true;
    } catch (err) {
      appLogger.error("AnnouncementsService.deleteAnnouncement error", err);
      throw err;
    }
  }
}

export const announcementsService = new AnnouncementsService();
