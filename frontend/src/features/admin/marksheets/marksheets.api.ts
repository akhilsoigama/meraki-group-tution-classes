import { trpc } from "../../../lib/trpc";
import { MarksheetItem, UploadMarksheetDTO } from "@meraki/shared";

export const marksheetsApi = {
  async list(params?: { standard?: string; studentId?: number }): Promise<MarksheetItem[]> {
    const res = await trpc.marksheets.list.query({
      standard: params?.standard || "ALL",
      studentId: params?.studentId,
    });
    return (res as MarksheetItem[]) || [];
  },

  async byId(id: number): Promise<MarksheetItem> {
    const res = await trpc.marksheets.byId.query(id);
    return res as MarksheetItem;
  },

  async upload(dto: UploadMarksheetDTO): Promise<MarksheetItem> {
    const res = await trpc.marksheets.upload.mutate(dto);
    return res as MarksheetItem;
  },

  async delete(id: number): Promise<{ success: boolean }> {
    const res = await trpc.marksheets.delete.mutate(id);
    return res as { success: boolean };
  },
};
