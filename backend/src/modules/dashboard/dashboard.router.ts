import { router, adminProcedure } from "../../trpc/trpc.js";
import { dashboardService } from "./dashboard.service.js";

export const dashboardRouter = router({
  // Query: Single aggregated Admin/Teacher dashboard summary (replaces 8 parallel list calls)
  getSummary: adminProcedure.query(async () => {
    return await dashboardService.getAdminSummary();
  }),
});
