import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { worksheetsApi } from "./worksheets.api";

export const worksheetQueryKeys = {
  all: ["worksheets"] as const,
  list: (className?: string) => ["worksheets", "list", className || "ALL"] as const,
};

export function useWorksheetsQuery(className?: string) {
  return useQuery({
    queryKey: worksheetQueryKeys.list(className),
    queryFn: async () => {
      const res = await worksheetsApi.list(className);
      return res.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateWorksheetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => worksheetsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: worksheetQueryKeys.all });
    },
  });
}

export function useUpdateWorksheetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: any }) => worksheetsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: worksheetQueryKeys.all });
    },
  });
}

export function useDeleteWorksheetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => worksheetsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: worksheetQueryKeys.all });
    },
  });
}
