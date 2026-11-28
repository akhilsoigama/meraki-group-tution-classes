import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentsApi } from "./students.api";
import { CreateStudentDTO, UpdateStudentDTO } from "@meraki/shared";

export const studentQueryKeys = {
  all: ["students"] as const,
  list: (filters?: { batch?: string; search?: string }) => ["students", "list", filters || {}] as const,
  detail: (id?: number) => ["students", "detail", id] as const,
};

export function useStudentsQuery(filters?: { batch?: string; search?: string }) {
  return useQuery({
    queryKey: studentQueryKeys.list(filters),
    queryFn: async () => {
      const res = await studentsApi.list(filters);
      return res.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useStudentByIdQuery(id?: number) {
  return useQuery({
    queryKey: studentQueryKeys.detail(id),
    queryFn: async () => {
      if (!id) return null;
      const res = await studentsApi.getById(id);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStudentDTO) => studentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
    },
  });
}

export function useUpdateStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateStudentDTO }) =>
      studentsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
    },
  });
}

export function useDeleteStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => studentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
    },
  });
}
