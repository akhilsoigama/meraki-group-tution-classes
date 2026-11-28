import { useQuery } from "@tanstack/react-query";
import { studentAnnouncementsApi } from "./announcements.api";

export const studentAnnouncementsQueryKeys = {
  all: ["student", "announcements"] as const,
  list: () => ["student", "announcements", "list"] as const,
};

export function useStudentAnnouncementsQuery() {
  return useQuery({
    queryKey: studentAnnouncementsQueryKeys.list(),
    queryFn: () => studentAnnouncementsApi.list(),
    staleTime: 1000 * 60 * 3,
  });
}
