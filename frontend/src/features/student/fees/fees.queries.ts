import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SubmitStudentFeePaymentDTO } from "@meraki/shared";
import { studentFeesApi } from "./fees.api";

export const studentFeesQueryKeys = {
  all: ["student", "fees"] as const,
  byStudent: (studentId?: number) => ["student", "fees", studentId] as const,
  qrConfig: ["student", "fees", "qr-config"] as const,
};

export function useStudentFeesQuery(studentId?: number) {
  return useQuery({
    queryKey: studentFeesQueryKeys.byStudent(studentId),
    queryFn: () => studentFeesApi.getByStudent(studentId!),
    enabled: Boolean(studentId),
    staleTime: 1000 * 60 * 3,
  });
}

export function usePaymentQrConfigQuery() {
  return useQuery({
    queryKey: studentFeesQueryKeys.qrConfig,
    queryFn: () => studentFeesApi.getQrConfig(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useSubmitStudentPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SubmitStudentFeePaymentDTO) => studentFeesApi.submitQrPayment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentFeesQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["fees"] });
    },
  });
}
