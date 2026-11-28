import { useQuery } from "@tanstack/react-query";
import { studentMarksApi, StudentScoreRecord } from "./marks.api";

export const studentMarksQueryKeys = {
  all: ["student", "marks"] as const,
  byStudent: (studentId?: number) => ["student", "marks", studentId] as const,
};

export function useStudentMarksQuery(studentId?: number) {
  return useQuery({
    queryKey: studentMarksQueryKeys.byStudent(studentId),
    queryFn: () => studentMarksApi.getByStudent(studentId!),
    enabled: Boolean(studentId),
    staleTime: 1000 * 60 * 2,
  });
}
