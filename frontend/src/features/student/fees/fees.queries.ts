import { useQuery } from "@tanstack/react-query";
import { studentFeesApi } from "./fees.api";

export const studentFeesQueryKeys = {
  all: ["student", "fees"] as const,
  byStudent: (studentId?: number) => ["student", "fees", studentId] as const,
};

export function useStudentFeesQuery(studentId?: number) {
  return useQuery({
    queryKey: studentFeesQueryKeys.byStudent(studentId),
    queryFn: () => studentFeesApi.getByStudent(studentId!),
    enabled: Boolean(studentId),
    staleTime: 1000 * 60 * 3,
  });
}
