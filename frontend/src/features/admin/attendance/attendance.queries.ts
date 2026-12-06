import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { attendanceApi } from "./attendance.api";
import { RecordBulkAttendanceDTO } from "@meraki/shared";

export const attendanceQueryKeys = {
  all: ["attendance"] as const,
  standardsOverview: () => ["attendance", "standards_overview"] as const,
  sessions: (standard?: string, batch?: string) =>
    ["attendance", "sessions", standard || "ALL", batch || "ALL"] as const,
  list: (date?: string, batch?: string) =>
    ["attendance", "list", date || "today", batch || "all"] as const,
  student: (studentId?: number) => ["attendance", "student", studentId] as const,
};

export function useStandardsOverviewQuery() {
  return useQuery({
    queryKey: attendanceQueryKeys.standardsOverview(),
    queryFn: () => attendanceApi.getStandardsOverview(),
    staleTime: 1000 * 60 * 2,
  });
}

export function useAttendanceSessionsQuery(params?: { standard?: string; batch?: string }) {
  return useQuery({
    queryKey: attendanceQueryKeys.sessions(params?.standard, params?.batch),
    queryFn: () => attendanceApi.getSessionsSummary(params),
    staleTime: 1000 * 60 * 2,
  });
}

export function useAttendanceQuery(
  dateOrParams?: string | { date?: string; batch?: string },
  batchArg?: string,
  options?: { enabled?: boolean }
) {
  const params =
    typeof dateOrParams === "string"
      ? { date: dateOrParams, batch: batchArg }
      : dateOrParams;

  return useQuery({
    queryKey: attendanceQueryKeys.list(params?.date, params?.batch),
    queryFn: async () => {
      const res = await attendanceApi.list(params);
      return res.data || [];
    },
    enabled: options?.enabled !== undefined ? options.enabled : true,
    staleTime: 1000 * 60 * 2,
  });
}

export function useRecordBulkAttendanceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RecordBulkAttendanceDTO) => attendanceApi.recordBulk(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
    },
  });
}

export function useStudentAttendanceQuery(
  studentId?: number | string | null,
  options?: { enabled?: boolean }
) {
  const numId = studentId ? Number(studentId) : undefined;
  return useQuery({
    queryKey: attendanceQueryKeys.student(numId),
    queryFn: async () => {
      if (!numId) return null;
      const res = await attendanceApi.getStudentAttendance(numId);
      return res.data;
    },
    enabled: !!numId && (options?.enabled !== undefined ? options.enabled : true),
  });
}
