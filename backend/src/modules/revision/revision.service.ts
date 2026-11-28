import { desc, eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { revisionNotesTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { RevisionEntity } from "./revision.model.js";

export class RevisionService {
  async listNotes(): Promise<RevisionEntity[]> {
    return await cacheManager.getOrSet(
      "coaching:revision:list",
      async () => {
        try {
          const rows = await db
            .select()
            .from(revisionNotesTable)
            .orderBy(desc(revisionNotesTable.id));
          return (rows || []) as RevisionEntity[];
        } catch (err) {
          appLogger.error("RevisionService.listNotes error", err);
          return [];
        }
      },
      300
    );
  }

  async createNote(data: Omit<RevisionEntity, "id">): Promise<RevisionEntity> {
    const finalFileUrl = await saveBase64File(data.fileUrl, "revision", "rev");
    const [newItem] = await db
      .insert(revisionNotesTable)
      .values({
        subject: data.subject,
        className: data.className,
        title: data.title,
        type: data.type,
        pages: data.pages || 1,
        fileUrl: finalFileUrl,
      })
      .returning();

    await cacheManager.delPrefix("coaching:revision");
    appLogger.info(`Added revision sheet '${newItem.title}' (ID ${newItem.id})`);
    return newItem as RevisionEntity;
  }

  async deleteNote(id: number): Promise<boolean> {
    const [existing] = await db
      .select({ fileUrl: revisionNotesTable.fileUrl })
      .from(revisionNotesTable)
      .where(eq(revisionNotesTable.id, id))
      .limit(1);

    if (existing) {
      if (existing.fileUrl) {
        deletePhysicalFile(existing.fileUrl);
      }
      await db.delete(revisionNotesTable).where(eq(revisionNotesTable.id, id));
      await cacheManager.delPrefix("coaching:revision");
      appLogger.info(`Deleted revision sheet ID ${id}`);
      return true;
    }
    return false;
  }
}

export const revisionService = new RevisionService();
