import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesApi, CreateExpenseDTO, UpdateExpenseDTO } from "./expenses.api";
import { toast } from "sonner";

export const expensesQueryKeys = {
  all: ["admin", "expenses"] as const,
  list: (month?: string) => ["admin", "expenses", "list", month || "ALL"] as const,
};

export function useExpensesQuery(
  month?: string,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: expensesQueryKeys.list(month),
    queryFn: () => expensesApi.list(month),
    staleTime: 1000 * 60 * 3,
    enabled: options?.enabled !== undefined ? options.enabled : true,
  });
}

export function useCreateExpenseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExpenseDTO) => expensesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expensesQueryKeys.all });
      toast.success("Expense recorded successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to record expense");
    },
  });
}

export function useUpdateExpenseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: UpdateExpenseDTO }) =>
      expensesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expensesQueryKeys.all });
      toast.success("Expense updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update expense");
    },
  });
}

export function useDeleteExpenseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => expensesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expensesQueryKeys.all });
      toast.success("Expense deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete expense");
    },
  });
}
