import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queriesApi, AdminQueryItem } from "./queries.api";
import { toast } from "sonner";

export const adminQueriesQueryKeys = {
  all: ["admin", "queries"] as const,
  list: () => ["admin", "queries", "list"] as const,
};

export function useQueriesQuery() {
  return useQuery({
    queryKey: adminQueriesQueryKeys.list(),
    queryFn: () => queriesApi.list(),
    staleTime: 1000 * 60 * 2,
  });
}

export function useResolveQueryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { queryId: number; reply: string }) =>
      queriesApi.resolve(params.queryId, params.reply),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueriesQueryKeys.all });
      toast.success("Doubt resolved & solution sent to student!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit resolution");
    },
  });
}
