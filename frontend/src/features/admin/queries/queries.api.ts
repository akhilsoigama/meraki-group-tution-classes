import { trpc } from "../../../lib/trpc";
import { AdminQueryItem, ResolveQueryDTO } from "./queries.types";

export type { AdminQueryItem, ResolveQueryDTO };

export const queriesApi = {
  async list(params?: { rollNo?: string; className?: string }): Promise<AdminQueryItem[]> {
    const res = await trpc.queries.list.query(params || {});
    return (res as AdminQueryItem[]) || [];
  },

  async resolve(payload: ResolveQueryDTO) {
    const res = await trpc.queries.resolve.mutate(payload);
    return res;
  },
};
