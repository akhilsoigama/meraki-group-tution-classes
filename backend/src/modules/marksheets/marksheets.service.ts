import { eq, desc, and, ilike, or } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { marksheetsTable, studentsTable, usersTable } from "../../db/schemas/index.js";
import { appLogger } from "../../core/logger.js";
import { cacheManager } from "../../core/redis.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { MarksheetItem, UploadMarksheetDTO, formatMarksheetItem } from "./marksheets.model.js";

export class MarksheetsService {
  async listMarksheets(params?: { standard?: string; studentId?: number }): Promise<MarksheetItem[]> {
    const standard = params?.standard || "ALL";
    const studentId = params?.studentId;
    const cacheKey = `coaching:marksheets:list:${standard}:${studentId || "all"}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const conditions = [];
          if (standard && standard !== "ALL") {
            conditions.push(
              or(
                ilike(marksheetsTable.standard, `%${standard}%`),
                ilike(studentsTable.batch, `%${standard}%`)
              )
            );
          }
          if (studentId) {
            conditions.push(eq(marksheetsTable.studentId, studentId));
          }

          const rows = await db
            .select({
              id: marksheetsTable.id,
              studentId: marksheetsTable.studentId,
              studentName: usersTable.name,
              rollNo: studentsTable.rollNo,
              batch: studentsTable.batch,
              title: marksheetsTable.title,
              examName: marksheetsTable.examName,
              standard: marksheetsTable.standard,
              academicYear: marksheetsTable.academicYear,
              fileUrl: marksheetsTable.fileUrl,
              fileType: marksheetsTable.fileType,
              percentage: marksheetsTable.percentage,
              totalMarks: marksheetsTable.totalMarks,
              status: marksheetsTable.status,
              remarks: marksheetsTable.remarks,
              uploadedAt: marksheetsTable.uploadedAt,
            })
            .from(marksheetsTable)
            .innerJoin(studentsTable, eq(marksheetsTable.studentId, studentsTable.id))
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
            .where(conditions.length > 0 ? and(...conditions) : undefined)
            .orderBy(desc(marksheetsTable.uploadedAt));

          return (rows || []).map(formatMarksheetItem);
        } catch (err) {
          appLogger.error("MarksheetsService.listMarksheets error", err);
          return [];
        }
      },
      120
    );
  }

  async getMarksheetById(id: number): Promise<MarksheetItem | null> {
    try {
      const [row] = await db
        .select({
          id: marksheetsTable.id,
          studentId: marksheetsTable.studentId,
          studentName: usersTable.name,
          rollNo: studentsTable.rollNo,
          batch: studentsTable.batch,
          title: marksheetsTable.title,
          examName: marksheetsTable.examName,
          standard: marksheetsTable.standard,
          academicYear: marksheetsTable.academicYear,
          fileUrl: marksheetsTable.fileUrl,
          fileType: marksheetsTable.fileType,
          percentage: marksheetsTable.percentage,
          totalMarks: marksheetsTable.totalMarks,
          status: marksheetsTable.status,
          remarks: marksheetsTable.remarks,
          uploadedAt: marksheetsTable.uploadedAt,
        })
        .from(marksheetsTable)
        .innerJoin(studentsTable, eq(marksheetsTable.studentId, studentsTable.id))
        .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
        .where(eq(marksheetsTable.id, id))
        .limit(1);

      return row ? formatMarksheetItem(row) : null;
    } catch {
      return null;
    }
  }

  async uploadMarksheet(dto: UploadMarksheetDTO): Promise<MarksheetItem> {
    try {
      const finalFileUrl = await saveBase64File(dto.fileUrl, "marksheets", "ms");
      if (!finalFileUrl) {
        throw new Error("A valid marksheet image or PDF upload is required.");
      }
      const [inserted] = await db
        .insert(marksheetsTable)
        .values({
          studentId: dto.studentId,
          title: dto.title,
          examName: dto.examName || null,
          standard: dto.standard,
          academicYear: dto.academicYear || null,
          fileUrl: finalFileUrl,
          fileType: dto.fileType || (finalFileUrl.endsWith(".pdf") ? "application/pdf" : "image/jpeg"),
          percentage: dto.percentage || null,
          totalMarks: dto.totalMarks || null,
          status: "VERIFIED",
          remarks: dto.remarks || null,
        })
        .returning();

      appLogger.info(`Uploaded marksheet '${dto.title}' for student ID ${dto.studentId}`);
      await cacheManager.delPrefix("coaching:marksheets");
      const complete = await this.getMarksheetById(inserted.id);
      return complete || formatMarksheetItem(inserted);
    } catch (err) {
      appLogger.error("MarksheetsService.uploadMarksheet error", err);
      throw err;
    }
  }

  async deleteMarksheet(id: number): Promise<{ success: boolean }> {
    const existing = await this.getMarksheetById(id);
    if (existing?.fileUrl) {
      deletePhysicalFile(existing.fileUrl);
    }
    await db.delete(marksheetsTable).where(eq(marksheetsTable.id, id));
    await cacheManager.delPrefix("coaching:marksheets");
    return { success: true };
  }
}

export const marksheetsService = new MarksheetsService();
