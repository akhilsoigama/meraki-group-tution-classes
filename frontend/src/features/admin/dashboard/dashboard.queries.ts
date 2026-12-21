import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./dashboard.api";

export const dashboardQueryKeys = {
  all: ["dashboard"] as const,
  summary: () => [...dashboardQueryKeys.all, "summary"] as const,
};

export function useAdminDashboardSummaryQuery() {
  return useQuery({
    queryKey: dashboardQueryKeys.summary(),
    queryFn: () => dashboardApi.getSummary(),
  });
}
