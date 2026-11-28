import { trpc } from "../../../lib/trpc";
import { StudentQueryItem, SubmitQueryDTO } from "./queries.types";

export type { StudentQueryItem, SubmitQueryDTO };

export const queriesApi = {
  async list(params?: { rollNo?: string; className?: string }) {
    const data = await trpc.queries.list.query(params || {});
    return {
      success: true,
      data: (data as StudentQueryItem[]) || [],
    };
  },

  async create(data: SubmitQueryDTO) {
    const res = await trpc.queries.create.mutate(data);
    return {
      success: true,
      data: res as StudentQueryItem,
    };
  },

  async resolve(queryId: number | string, reply: string) {
    const res = await trpc.queries.resolve.mutate({ queryId: Number(queryId), reply });
    return {
      success: true,
      data: res,
    };
  },
};
