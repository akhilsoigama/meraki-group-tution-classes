import { useQuery } from "@tanstack/react-query";
import { studentWorksheetsApi } from "./worksheets.api";

export const studentWorksheetsQueryKeys = {
  all: ["student", "worksheets"] as const,
  list: (className?: string) => ["student", "worksheets", className || "ALL"] as const,
};

export function useStudentWorksheetsQuery(className?: string) {
  return useQuery({
    queryKey: studentWorksheetsQueryKeys.list(className),
    queryFn: () => studentWorksheetsApi.list(className),
    staleTime: 1000 * 60 * 3,
  });
}
