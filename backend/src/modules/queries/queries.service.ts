import { and, desc, eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { studentQueriesTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File } from "../../core/fileStorage.js";
import { StudentQueryEntity } from "./queries.model.js";

export class QueriesService {
  async listQueries(params?: { rollNo?: string; className?: string }): Promise<StudentQueryEntity[]> {
    const { rollNo, className } = params || {};
    const cacheKey = `coaching:queries:list:${rollNo || "all"}:${className || "all"}`;
    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const conditions = [];
          if (rollNo) {
            conditions.push(eq(studentQueriesTable.rollNo, rollNo));
          }
          if (className && className !== "all") {
            conditions.push(eq(studentQueriesTable.className, className));
          }

          const baseQuery = db.select().from(studentQueriesTable);
          const rows = await (conditions.length > 0
            ? baseQuery.where(and(...conditions)).orderBy(desc(studentQueriesTable.id))
            : baseQuery.orderBy(desc(studentQueriesTable.id)));

          return (rows || []).map((r) => ({
            ...r,
            rollNo: r.rollNo || "N/A",
            className: r.className || "10th",
            createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
          })) as StudentQueryEntity[];
        } catch (err) {
          appLogger.error("QueriesService.listQueries error", err);
          return [];
        }
      },
      60
    );
  }

  async createQuery(params: {
    studentName: string;
    rollNo?: string;
    className?: string;
    subject: string;
    question: string;
  }): Promise<StudentQueryEntity> {
    const [newQuery] = await db
      .insert(studentQueriesTable)
      .values({
        studentName: params.studentName || "Student",
        rollNo: params.rollNo || "N/A",
        className: params.className || "10th",
        subject: params.subject,
        question: params.question,
        status: "PENDING",
      })
      .returning();

    await cacheManager.delPrefix("coaching:queries");
    appLogger.info(`Created query ID ${newQuery.id} by ${params.studentName}`);
    return {
      ...newQuery,
      rollNo: newQuery.rollNo || "N/A",
      className: newQuery.className || "10th",
      createdAt: newQuery.createdAt ? new Date(newQuery.createdAt).toISOString() : new Date().toISOString(),
    } as StudentQueryEntity;
  }

  async resolveQuery(
    queryId: number,
    resolutionText?: string,
    replyAttachmentData?: string | null
  ): Promise<StudentQueryEntity> {
    const cleanReply = (resolutionText || "").trim();
    const cleanAttachment = (replyAttachmentData || "").trim();

    if (!cleanReply && !cleanAttachment) {
      throw new Error("Please enter a reply or attach an image/PDF solution.");
    }

    const savedAttachmentUrl = cleanAttachment
      ? await saveBase64File(cleanAttachment, "queries", "reply")
      : null;

    const [updated] = await db
      .update(studentQueriesTable)
      .set({
        status: "RESOLVED",
        reply: cleanReply || null,
        replyAttachmentUrl: savedAttachmentUrl,
      })
      .where(eq(studentQueriesTable.id, queryId))
      .returning();

    if (!updated) {
      throw new Error(`Query with ID ${queryId} not found`);
    }

    await cacheManager.delPrefix("coaching:queries");
    appLogger.info(`Resolved query ID ${queryId}`);
    return {
      ...updated,
      rollNo: updated.rollNo || "N/A",
      className: updated.className || "10th",
      createdAt: updated.createdAt ? new Date(updated.createdAt).toISOString() : new Date().toISOString(),
    } as StudentQueryEntity;
  }
}

export const queriesService = new QueriesService();
