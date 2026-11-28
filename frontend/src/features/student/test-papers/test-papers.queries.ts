import { useQuery } from "@tanstack/react-query";
import { studentTestPapersApi } from "./test-papers.api";

export const studentTestPapersQueryKeys = {
  all: ["student", "test-papers"] as const,
  list: () => ["student", "test-papers", "list"] as const,
};

export function useStudentTestPapersQuery() {
  return useQuery({
    queryKey: studentTestPapersQueryKeys.list(),
    queryFn: () => studentTestPapersApi.list(),
    staleTime: 1000 * 60 * 5,
  });
}
