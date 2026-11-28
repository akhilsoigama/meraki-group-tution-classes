import { useQuery } from "@tanstack/react-query";
import { studentDashboardApi } from "./dashboard.api";

export const studentDashboardQueryKeys = {
  all: ["student", "dashboard"] as const,
  summary: (studentId: number, className: string, batch: string) =>
    ["student", "dashboard", studentId, className, batch] as const,
};

export function useStudentDashboardQuery(params: {
  studentId: number;
  className: string;
  batch: string;
}) {
  return useQuery({
    queryKey: studentDashboardQueryKeys.summary(params.studentId, params.className, params.batch),
    queryFn: () => studentDashboardApi.getSummary(params),
    staleTime: 1000 * 60 * 2,
    enabled: Boolean(params.studentId),
  });
}
