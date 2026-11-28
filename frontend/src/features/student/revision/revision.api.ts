import { trpc } from "../../../lib/trpc";
import { RevisionNoteItem } from "@meraki/shared";

export const studentRevisionApi = {
  async list(): Promise<RevisionNoteItem[]> {
    const res = await trpc.revision.list.query();
    return (res as RevisionNoteItem[]) || [];
  },
};
