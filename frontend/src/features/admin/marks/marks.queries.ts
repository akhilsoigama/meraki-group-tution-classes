import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marksApi } from "./marks.api";

export const marksQueryKeys = {
  all: ["tests"] as const,
  tests: (filters?: { batch?: string; subject?: string; testType?: string }) =>
    ["tests", "list", filters || {}] as const,
  marks: (testId?: number | string | null) =>
    ["tests", "marks", testId ? String(testId) : null] as const,
  student: (studentId?: number | string | null) =>
    ["tests", "student", studentId ? String(studentId) : null] as const,
};

export function useTestsQuery(
  params?: { batch?: string; subject?: string; testType?: string },
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: marksQueryKeys.tests(params),
    queryFn: async () => {
      const res = await marksApi.listTests(params);
      return res.data || [];
    },
    enabled: options?.enabled !== undefined ? options.enabled : true,
    staleTime: 1000 * 60 * 2,
  });
}

export function useTestMarksQuery(testId?: number | string | null, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: marksQueryKeys.marks(testId),
    queryFn: async () => {
      if (!testId) return [];
      const res = await marksApi.getMarks(testId);
      return res.data || [];
    },
    enabled: !!testId && (options?.enabled !== undefined ? options.enabled : true),
    staleTime: 1000 * 60 * 1,
  });
}

export function useStudentMarksQuery(
  studentId?: number | string | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: marksQueryKeys.student(studentId),
    queryFn: async () => {
      if (!studentId) return [];
      const res = await marksApi.getStudentMarks(studentId);
      return res.data || [];
    },
    enabled: !!studentId && (options?.enabled !== undefined ? options.enabled : true),
  });
}

export function useCreateTestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof marksApi.createTest>[0]) => marksApi.createTest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marksQueryKeys.all });
    },
  });
}

export function useUpdateTestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      testId,
      data,
    }: {
      testId: number | string;
      data: Parameters<typeof marksApi.updateTest>[1];
    }) => marksApi.updateTest(testId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: marksQueryKeys.marks(variables.testId) });
      queryClient.invalidateQueries({ queryKey: marksQueryKeys.all });
    },
  });
}

export function useDeleteTestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (testId: number | string) => marksApi.deleteTest(testId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marksQueryKeys.all });
    },
  });
}

export function useRecordTestMarksMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: {
      testId: number | string;
      marks?: any[];
      scores?: any[];
    }) => {
      const list = variables.marks || variables.scores || [];
      return marksApi.recordMarks(variables.testId, list);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: marksQueryKeys.marks(variables.testId) });
      queryClient.invalidateQueries({ queryKey: marksQueryKeys.all });
    },
  });
}
