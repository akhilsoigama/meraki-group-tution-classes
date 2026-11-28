import { trpc } from "../../../lib/trpc";
import { AdminQueryItem, ResolveQueryDTO } from "./queries.types";

export type { AdminQueryItem, ResolveQueryDTO };

export const queriesApi = {
  async list(params?: { rollNo?: string; className?: string }): Promise<AdminQueryItem[]> {
    const res = await trpc.queries.list.query(params || {});
    return (res as AdminQueryItem[]) || [];
  },

  async resolve(queryId: number, reply: string) {
    const res = await trpc.queries.resolve.mutate({ queryId, reply });
    return res;
  },
};
