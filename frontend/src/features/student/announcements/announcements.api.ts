import { trpc } from "../../../lib/trpc";
import { AnnouncementItem } from "./announcements.types";

export const studentAnnouncementsApi = {
  async list(): Promise<AnnouncementItem[]> {
    const res = await trpc.announcements.list.query();
    return (res as AnnouncementItem[]) || [];
  },
};
