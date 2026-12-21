import { AdminDashboardSummary } from "@meraki/shared";
import { trpc } from "../../../lib/trpc";

export const dashboardApi = {
  async getSummary(): Promise<AdminDashboardSummary> {
    return (await trpc.dashboard.getSummary.query()) as AdminDashboardSummary;
  },
};
