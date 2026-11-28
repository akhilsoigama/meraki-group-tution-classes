import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { testPapersApi, CreateTestPaperDTO } from "./test-papers.api";
import { toast } from "sonner";

export const testPapersQueryKeys = {
  all: ["admin", "test-papers"] as const,
  list: () => ["admin", "test-papers", "list"] as const,
};

export function useTestPapersQuery() {
  return useQuery({
    queryKey: testPapersQueryKeys.list(),
    queryFn: () => testPapersApi.list(),
    staleTime: 1000 * 60 * 3,
  });
}

export function useCreateTestPaperMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTestPaperDTO) => testPapersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: testPapersQueryKeys.all });
      toast.success("Official test paper uploaded successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to upload test paper");
    },
  });
}

export function useDeleteTestPaperMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => testPapersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: testPapersQueryKeys.all });
      toast.success("Test paper deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete test paper");
    },
  });
}
