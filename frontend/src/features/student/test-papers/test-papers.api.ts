import { trpc } from "../../../lib/trpc";
import { TestPaperItem } from "@meraki/shared";

export const studentTestPapersApi = {
  async list(): Promise<TestPaperItem[]> {
    const res = await trpc.testPapers.list.query();
    return (res as TestPaperItem[]) || [];
  },
};
