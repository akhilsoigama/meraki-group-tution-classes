import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesApi, CreateExpenseDTO } from "./expenses.api";
import { toast } from "sonner";

export const expensesQueryKeys = {
  all: ["admin", "expenses"] as const,
  list: (month?: string) => ["admin", "expenses", "list", month || "ALL"] as const,
};

export function useExpensesQuery(month?: string) {
  return useQuery({
    queryKey: expensesQueryKeys.list(month),
    queryFn: () => expensesApi.list(month),
    staleTime: 1000 * 60 * 3,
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
