import { eq, desc } from "drizzle-orm";
import { db, pool } from "../../plugins/db.js";
import { worksheetsTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { WorksheetEntity, formatWorksheetItem } from "./worksheets.model.js";

export class WorksheetsService {
  async listWorksheets(className?: string): Promise<WorksheetEntity[]> {
    const cacheKey = `coaching:worksheets:list:${className || "ALL"}`;
    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          if (className && className !== "ALL") {
            const rows = await db
              .select()
              .from(worksheetsTable)
              .where(eq(worksheetsTable.className, className))
              .orderBy(desc(worksheetsTable.createdAt));
            return (rows || []).map(formatWorksheetItem);
          }

          const rows = await db
            .select()
            .from(worksheetsTable)
            .orderBy(desc(worksheetsTable.createdAt));
          return (rows || []).map(formatWorksheetItem);
        } catch (err) {
          appLogger.error("WorksheetsService.listWorksheets error", err);
          const res = await pool.query("SELECT * FROM worksheets ORDER BY created_at DESC");
          return (res.rows || []).map(formatWorksheetItem);
        }
      },
      300
    );
  }

  async getWorksheetById(id: number): Promise<WorksheetEntity | null> {
    try {
      const [row] = await db
        .select()
        .from(worksheetsTable)
        .where(eq(worksheetsTable.id, id));
      return row ? formatWorksheetItem(row) : null;
    } catch {
      const res = await pool.query("SELECT * FROM worksheets WHERE id = $1", [id]);
      return res.rows?.[0] ? formatWorksheetItem(res.rows[0]) : null;
    }
  }

  async createWorksheet(data: {
    className: string;
    chapter: string;
    title: string;
    fileUrl?: string | null;
    fileSize?: string | null;
  }): Promise<WorksheetEntity> {
    const finalFileUrl = data.fileUrl ? await saveBase64File(data.fileUrl, "worksheets") : null;

    try {
      const [inserted] = await db
        .insert(worksheetsTable)
        .values({
          className: data.className,
          chapter: data.chapter,
          title: data.title,
          fileUrl: finalFileUrl,
          fileSize: data.fileSize || null,
        })
        .returning();

      await cacheManager.delPrefix("coaching:worksheets");
      appLogger.info(`Created worksheet '${data.title}' for class ${data.className}`);
      return formatWorksheetItem(inserted);
    } catch {
      const res = await pool.query(
        `INSERT INTO worksheets (class_name, chapter, title, file_url, file_size)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, class_name AS "className", chapter, title, file_url AS "fileUrl", file_size AS "fileSize", created_at AS "createdAt"`,
        [data.className, data.chapter, data.title, finalFileUrl, data.fileSize || null]
      );
      await cacheManager.delPrefix("coaching:worksheets");
      return formatWorksheetItem(res.rows[0]);
    }
  }

  async updateWorksheet(id: number, data: Partial<WorksheetEntity>): Promise<WorksheetEntity> {
    let finalFileUrl = data.fileUrl;
    if (data.fileUrl && data.fileUrl.startsWith("data:")) {
      const existing = await this.getWorksheetById(id);
      if (existing?.fileUrl) {
        deletePhysicalFile(existing.fileUrl);
      }
      finalFileUrl = await saveBase64File(data.fileUrl, "worksheets", "ws");
    }

    try {
      const [updated] = await db
        .update(worksheetsTable)
        .set({
          className: data.className,
          chapter: data.chapter,
          title: data.title,
          fileUrl: finalFileUrl,
          fileSize: data.fileSize,
        })
        .where(eq(worksheetsTable.id, id))
        .returning();
      await cacheManager.delPrefix("coaching:worksheets");
      return formatWorksheetItem(updated);
    } catch {
      const res = await pool.query(
        `UPDATE worksheets
         SET class_name = $1, chapter = $2, title = $3, file_url = $4, file_size = $5
         WHERE id = $6
         RETURNING id, class_name AS "className", chapter, title, file_url AS "fileUrl", file_size AS "fileSize", created_at AS "createdAt"`,
        [data.className, data.chapter, data.title, finalFileUrl, data.fileSize, id]
      );
      await cacheManager.delPrefix("coaching:worksheets");
      return formatWorksheetItem(res.rows[0]);
    }
  }

  async deleteWorksheet(id: number): Promise<boolean> {
    const existing = await this.getWorksheetById(id);
    if (!existing) {
      throw new Error("Worksheet not found");
    }

    // Clean up physical file from disk
    if (existing.fileUrl) {
      deletePhysicalFile(existing.fileUrl);
    }

    try {
      await db.delete(worksheetsTable).where(eq(worksheetsTable.id, id));
    } catch {
      await pool.query("DELETE FROM worksheets WHERE id = $1", [id]);
    }

    await cacheManager.delPrefix("coaching:worksheets");
    appLogger.info(`Deleted worksheet ID ${id}`);
    return true;
  }
}

export const worksheetsService = new WorksheetsService();
