import { trpc } from "../../../lib/trpc";
import { AnnouncementItem, CreateAnnouncementDTO } from "./announcements.types";

export const announcementsApi = {
  async list(): Promise<AnnouncementItem[]> {
    const res = await trpc.announcements.list.query();
    return (res as AnnouncementItem[]) || [];
  },

  async create(data: CreateAnnouncementDTO) {
    const res = await trpc.announcements.create.mutate(data);
    return res;
  },

  async update(id: number | string, data: Partial<CreateAnnouncementDTO>) {
    const res = await trpc.announcements.update.mutate({ id: Number(id), data });
    return res;
  },

  async delete(id: number | string) {
    const res = await trpc.announcements.delete.mutate(Number(id));
    return res;
  },
};
