import { ilike, and } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { materialsTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File } from "../../core/fileStorage.js";
import { MaterialEntity, MaterialType } from "./materials.model.js";

export class MaterialsService {
  async listMaterials(params?: { subject?: string; batch?: string }): Promise<MaterialEntity[]> {
    const { subject, batch } = params || {};
    const cacheKey = `coaching:materials:${subject || "all"}:${batch || "all"}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const conditions = [];
          if (subject && subject.toLowerCase() !== "all") {
            conditions.push(ilike(materialsTable.subject, `%${subject}%`));
          }
          if (batch && batch.toLowerCase() !== "all") {
            conditions.push(ilike(materialsTable.batch, `%${batch}%`));
          }

          const query = db.select().from(materialsTable);
          const rows =
            conditions.length > 0
              ? await query.where(and(...conditions))
              : await query;

          return (rows || []) as MaterialEntity[];
        } catch (err) {
          appLogger.error("MaterialsService.listMaterials error", err);
          return [];
        }
      },
      600
    );
  }

  async createMaterial(data: {
    title: string;
    subject: string;
    batch?: string;
    fileUrl: string;
    type: MaterialType;
    hasUnsolvedQues?: boolean;
  }): Promise<MaterialEntity> {
    const savedFileUrl = await saveBase64File(data.fileUrl, "materials", "mat");
    if (!savedFileUrl) {
      throw new Error("A valid file upload or URL is required.");
    }
    const [record] = await db
      .insert(materialsTable)
      .values({
        title: data.title,
        subject: data.subject,
        batch: data.batch || "Batch A",
        fileUrl: savedFileUrl,
        type: data.type,
        hasUnsolvedQues: Boolean(data.hasUnsolvedQues),
      })
      .returning();

    await cacheManager.delPrefix("coaching:materials");
    appLogger.info(`Created material '${data.title}' [${data.type}]`);
    return record as MaterialEntity;
  }
}

export const materialsService = new MaterialsService();
