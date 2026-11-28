import { trpc } from "../../../lib/trpc";
import { WorksheetItem } from "@meraki/shared";

function extractFormData(formData: FormData | any) {
  if (typeof FormData !== "undefined" && formData instanceof FormData) {
    const payload: Record<string, any> = {};
    formData.forEach((val, key) => {
      payload[key] = val;
    });
    return payload;
  }
  return formData;
}

export const worksheetsApi = {
  async list(className?: string) {
    const cls = className && className !== "ALL" ? className : undefined;
    const data = await trpc.worksheets.list.query(cls);
    return {
      success: true,
      data: (data as WorksheetItem[]) || [],
    };
  },

  async create(formData: FormData | any) {
    const payload = extractFormData(formData);
    const res = await trpc.worksheets.create.mutate(payload);
    return {
      success: true,
      data: res as WorksheetItem,
    };
  },

  async update(id: number | string, formData: FormData | any) {
    const payload = extractFormData(formData);
    const res = await trpc.worksheets.update.mutate({ id: Number(id), data: payload });
    return {
      success: true,
      data: res as WorksheetItem,
    };
  },

  async delete(id: number | string) {
    await trpc.worksheets.delete.mutate(Number(id));
    return {
      success: true,
      message: "Worksheet deleted successfully",
    };
  },
};
