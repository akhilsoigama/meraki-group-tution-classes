import { useQuery } from "@tanstack/react-query";
import { studentAttendanceApi } from "./attendance.api";

export const studentAttendanceQueryKeys = {
  all: ["student", "attendance"] as const,
  byStudent: (studentId?: number) => ["student", "attendance", studentId] as const,
};

export function useStudentAttendanceQuery(studentId?: number) {
  return useQuery({
    queryKey: studentAttendanceQueryKeys.byStudent(studentId),
    queryFn: () => studentAttendanceApi.getByStudent(studentId!),
    enabled: Boolean(studentId),
    staleTime: 1000 * 60 * 2,
  });
}
