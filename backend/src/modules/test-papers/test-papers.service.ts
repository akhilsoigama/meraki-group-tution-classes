import { desc, eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { testPapersTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { TestPaperEntity } from "./test-papers.model.js";

export class TestPapersService {
  async listPapers(): Promise<TestPaperEntity[]> {
    return await cacheManager.getOrSet(
      "coaching:test-papers:list",
      async () => {
        try {
          const rows = await db
            .select()
            .from(testPapersTable)
            .orderBy(desc(testPapersTable.scheduledDate), desc(testPapersTable.id));
          return (rows || []).map((r) => ({
            ...r,
            totalMarks: Number(r.totalMarks),
          })) as TestPaperEntity[];
        } catch (err) {
          appLogger.error("TestPapersService.listPapers error", err);
          return [];
        }
      },
      300
    );
  }

  async createPaper(data: Omit<TestPaperEntity, "id">): Promise<TestPaperEntity> {
    const finalFileUrl = await saveBase64File(data.fileUrl, "test-papers", "tp");
    const [newPaper] = await db
      .insert(testPapersTable)
      .values({
        testTitle: data.testTitle,
        testType: data.testType,
        className: data.className,
        subject: data.subject,
        totalMarks: String(data.totalMarks),
        durationMinutes: data.durationMinutes || 60,
        scheduledDate: data.scheduledDate,
        status: data.status || "UPCOMING",
        fileUrl: finalFileUrl,
      })
      .returning();

    await cacheManager.delPrefix("coaching:test-papers");
    appLogger.info(`Created test paper '${newPaper.testTitle}' (ID ${newPaper.id})`);
    return {
      ...newPaper,
      totalMarks: Number(newPaper.totalMarks),
    } as TestPaperEntity;
  }

  async deletePaper(id: number): Promise<boolean> {
    const [existing] = await db
      .select({ fileUrl: testPapersTable.fileUrl })
      .from(testPapersTable)
      .where(eq(testPapersTable.id, id))
      .limit(1);

    if (existing) {
      if (existing.fileUrl) {
        deletePhysicalFile(existing.fileUrl);
      }
      await db.delete(testPapersTable).where(eq(testPapersTable.id, id));
      await cacheManager.delPrefix("coaching:test-papers");
      appLogger.info(`Deleted test paper ID ${id}`);
      return true;
    }
    return false;
  }
}

export const testPapersService = new TestPapersService();
