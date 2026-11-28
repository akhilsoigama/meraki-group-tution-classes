import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { revisionApi, CreateRevisionDTO } from "./revision.api";
import { toast } from "sonner";

export const revisionQueryKeys = {
  all: ["admin", "revision"] as const,
  list: () => ["admin", "revision", "list"] as const,
};

export function useRevisionQuery() {
  return useQuery({
    queryKey: revisionQueryKeys.list(),
    queryFn: () => revisionApi.list(),
    staleTime: 1000 * 60 * 3,
  });
}

export function useCreateRevisionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRevisionDTO) => revisionApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: revisionQueryKeys.all });
      toast.success("Revision material published successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to upload revision note");
    },
  });
}

export function useDeleteRevisionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => revisionApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: revisionQueryKeys.all });
      toast.success("Revision material deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete revision material");
    },
  });
}
