import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { feesApi } from "./fees.api";
import { CollectFeeDTO } from "@meraki/shared";

export const feeQueryKeys = {
  all: ["fees"] as const,
  list: (filters?: { month?: string; status?: string }) => ["fees", "list", filters || {}] as const,
  student: (studentId?: number) => ["fees", "student", studentId] as const,
};

export function useFeesQuery(filters?: { month?: string; status?: string }) {
  return useQuery({
    queryKey: feeQueryKeys.list(filters),
    queryFn: async () => {
      const res = await feesApi.list(filters);
      return res.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useCollectFeeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CollectFeeDTO) => feesApi.collect(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeQueryKeys.all });
    },
  });
}

export function useFeeReminderMutation() {
  return useMutation({
    mutationFn: (feeId: number) => feesApi.generateReminder(feeId),
  });
}

export function useStudentFeesQuery(
  studentId?: number | string | null,
  options?: { enabled?: boolean }
) {
  const numId = studentId ? Number(studentId) : undefined;
  return useQuery({
    queryKey: feeQueryKeys.student(numId),
    queryFn: async () => {
      if (!numId) return [];
      const res = await feesApi.getStudentFees(numId);
      return res.data || [];
    },
    enabled: !!numId && (options?.enabled !== undefined ? options.enabled : true),
    staleTime: 1000 * 60 * 2,
  });
}
