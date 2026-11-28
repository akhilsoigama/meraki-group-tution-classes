import { trpc } from "../../../lib/trpc";
import { WorksheetItem } from "@meraki/shared";

export const studentWorksheetsApi = {
  async list(className?: string): Promise<WorksheetItem[]> {
    const res = await trpc.worksheets.list.query(className);
    return (res as WorksheetItem[]) || [];
  },
};
