import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queriesApi, AdminQueryItem, ResolveQueryDTO } from "./queries.api";
import { toast } from "sonner";

export const adminQueriesQueryKeys = {
  all: ["admin", "queries"] as const,
  list: () => ["admin", "queries", "list"] as const,
};

export function useQueriesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: adminQueriesQueryKeys.list(),
    queryFn: () => queriesApi.list(),
    staleTime: 1000 * 60 * 2,
    enabled: options?.enabled !== undefined ? options.enabled : true,
  });
}

export function useResolveQueryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: ResolveQueryDTO) => queriesApi.resolve(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueriesQueryKeys.all });
      toast.success("Doubt resolved & solution sent to student!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit resolution");
    },
  });
}
