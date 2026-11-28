import { trpc } from "../../../lib/trpc";
import { TestPaperItem } from "@meraki/shared";

export interface CreateTestPaperDTO {
  testTitle: string;
  testType: "CT" | "GT";
  className: string;
  subject: string;
  totalMarks: number;
  durationMinutes: number;
  scheduledDate: string;
  status?: "UPCOMING" | "ONGOING" | "COMPLETED";
  fileUrl?: string;
}

export const testPapersApi = {
  async list(): Promise<TestPaperItem[]> {
    const res = await trpc.testPapers.list.query();
    return (res as TestPaperItem[]) || [];
  },

  async create(data: CreateTestPaperDTO) {
    const res = await trpc.testPapers.create.mutate(data);
    return res as TestPaperItem;
  },

  async delete(id: number) {
    const res = await trpc.testPapers.delete.mutate(id);
    return res;
  },
};
