import { trpc } from "../../../lib/trpc";
import { RevisionNoteItem } from "@meraki/shared";

export interface CreateRevisionDTO {
  subject: string;
  className: string;
  title: string;
  type: "FORMULA_SHEET" | "MIND_MAP" | "SUMMARY";
  pages: number;
  fileUrl?: string;
}

export const revisionApi = {
  async list(): Promise<RevisionNoteItem[]> {
    const res = await trpc.revision.list.query();
    return (res as RevisionNoteItem[]) || [];
  },

  async create(data: CreateRevisionDTO) {
    const res = await trpc.revision.create.mutate(data);
    return res as RevisionNoteItem;
  },

  async delete(id: number) {
    const res = await trpc.revision.delete.mutate(id);
    return res;
  },
};
