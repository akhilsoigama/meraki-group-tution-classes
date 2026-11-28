import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queriesApi, StudentQueryItem } from "./queries.api";
import { toast } from "sonner";

export const studentQueriesQueryKeys = {
  all: ["student", "queries"] as const,
  list: () => ["student", "queries", "list"] as const,
};

export function useStudentQueriesQuery() {
  return useQuery({
    queryKey: studentQueriesQueryKeys.list(),
    queryFn: async () => {
      const res = await queriesApi.list();
      return (res.data as StudentQueryItem[]) || [];
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useSubmitStudentQueryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      rollNo: string;
      className: string;
      subject: string;
      question: string;
      studentName?: string;
    }) => queriesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentQueriesQueryKeys.all });
      toast.success("Doubt ticket submitted to faculty!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit doubt");
    },
  });
}
