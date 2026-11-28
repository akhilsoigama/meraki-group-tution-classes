import { useQuery } from "@tanstack/react-query";
import { studentTimetableApi } from "./timetable.api";

export const studentTimetableQueryKeys = {
  all: ["student", "timetable"] as const,
  grid: () => ["student", "timetable", "grid"] as const,
};

export function useStudentTimetableQuery() {
  return useQuery({
    queryKey: studentTimetableQueryKeys.grid(),
    queryFn: () => studentTimetableApi.get(),
    staleTime: 1000 * 60 * 5,
  });
}
