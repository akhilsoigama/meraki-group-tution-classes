import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marksheetsApi } from "./marksheets.api";
import { UploadMarksheetDTO } from "@meraki/shared";

export const marksheetsQueryKeys = {
  all: ["marksheets"] as const,
  list: (standard?: string, studentId?: number) =>
    ["marksheets", "list", standard || "ALL", studentId || "all"] as const,
  detail: (id?: number) => ["marksheets", "detail", id] as const,
};

export function useMarksheetsQuery(params?: { standard?: string; studentId?: number }) {
  return useQuery({
    queryKey: marksheetsQueryKeys.list(params?.standard, params?.studentId),
    queryFn: () => marksheetsApi.list(params),
    staleTime: 1000 * 60 * 2,
  });
}

export function useMarksheetDetailQuery(id?: number) {
  return useQuery({
    queryKey: marksheetsQueryKeys.detail(id),
    queryFn: () => (id ? marksheetsApi.byId(id) : null),
    enabled: !!id,
  });
}

export function useUploadMarksheetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: UploadMarksheetDTO) => marksheetsApi.upload(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marksheetsQueryKeys.all });
    },
  });
}

export function useDeleteMarksheetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => marksheetsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marksheetsQueryKeys.all });
    },
  });
}
