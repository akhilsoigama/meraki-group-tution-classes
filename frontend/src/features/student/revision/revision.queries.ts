import { useQuery } from "@tanstack/react-query";
import { studentRevisionApi } from "./revision.api";

export const studentRevisionQueryKeys = {
  all: ["student", "revision"] as const,
  list: () => ["student", "revision", "list"] as const,
};

export function useStudentRevisionQuery() {
  return useQuery({
    queryKey: studentRevisionQueryKeys.list(),
    queryFn: () => studentRevisionApi.list(),
    staleTime: 1000 * 60 * 5,
  });
}
