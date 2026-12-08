import { apiFetch, API_BASE } from "./http";
import { trpc } from "./trpc";
import { clearSession } from "./auth";
import { studentsApi } from "../features/admin/students/students.api";
import { feesApi } from "../features/admin/fees/fees.api";
import { attendanceApi } from "../features/admin/attendance/attendance.api";
import { worksheetsApi } from "../features/admin/worksheets/worksheets.api";
import { timetableApi } from "../features/admin/timetable/timetable.api";
import { marksApi } from "../features/admin/marks/marks.api";
import { queriesApi } from "../features/student/queries/queries.api";

export { apiFetch, API_BASE };

export const api = {
  // Feature modules
  students: studentsApi,
  fees: feesApi,
  attendance: attendanceApi,
  worksheets: worksheetsApi,
  timetable: timetableApi,
  tests: marksApi,
  queries: queriesApi,

  // Authentication via tRPC
  auth: {
    async login(data: { phone: string; password?: string; rememberMe?: boolean }) {
      const res = await trpc.auth.login.mutate(data);
      return {
        success: true,
        token: res.token,
        user: res.user as { id: number; name: string; phone: string; role: "ADMIN" | "STUDENT" },
      };
    },

    async logout() {
      try {
        await trpc.auth.logout.mutate();
        return { success: true, message: "Logged out successfully" };
      } finally {
        clearSession();
      }
    },

    async me() {
      const res = await trpc.auth.me.query();
      return { success: true, user: res?.user };
    },

    async getProfile() {
      const res = await trpc.auth.getProfile.query();
      return { success: true, profile: res as any };
    },

    async updateProfile(data: { name?: string; phone?: string; email?: string; photoUrl?: string; address?: string; dob?: string }) {
      const res = await trpc.auth.updateProfile.mutate(data);
      return { success: true, profile: res as any };
    },

    async changePassword(data: { oldPassword: string; newPassword: string }) {
      const res = await trpc.auth.changePassword.mutate(data);
      return { success: true, data: res };
    },
    async requestPasswordReset(phone: string) {
      const res = await trpc.auth.requestPasswordReset.mutate({ phone });
      return { success: true, data: res };
    },
    async resetPasswordWithOtp(data: {
      phone: string;
      otp: string;
      newPassword: string;
    }) {
      const res = await trpc.auth.resetPasswordWithOtp.mutate(data);
      return { success: true, data: res };
    },
  },

  // Expenses via tRPC
  expenses: {
    async list(month?: string) {
      const selectedMonth = month && month !== "all" ? month : undefined;
      const data = await trpc.expenses.list.query(selectedMonth);
      return {
        success: true,
        totalAmount: (data as any)?.totalAmount || "0",
        count: (data as any)?.count || (Array.isArray(data) ? data.length : 0),
        data: (Array.isArray(data) ? data : (data as any)?.data || (data as any)?.items || []) as any[],
      };
    },

    async create(data: { title: string; amount: string; category?: string; expenseDate?: string }) {
      const res = await trpc.expenses.create.mutate(data);
      return {
        success: true,
        message: "Expense recorded successfully",
        data: res,
      };
    },
  },

  // Announcements via tRPC
  announcements: {
    async list() {
      const data = await trpc.announcements.list.query();
      return {
        success: true,
        data: (data as any[]) || [],
      };
    },

    async create(data: { title: string; message: string; type: "HOLIDAY" | "CELEBRATION" | "GENERAL"; imageUrl?: string }) {
      const res = await trpc.announcements.create.mutate(data);
      return {
        success: true,
        data: res,
      };
    },
  },

  // Study Materials via tRPC
  materials: {
    async list(params?: { subject?: string; batch?: string }) {
      const data = await trpc.materials.list.query(params || {});
      return {
        success: true,
        data: (data as any[]) || [],
      };
    },

    async create(data: {
      title: string;
      subject: string;
      batch?: string;
      fileUrl: string;
      type: "WORKSHEET" | "SOLUTION" | "NOTES" | "DOUBT";
      hasUnsolvedQues?: boolean;
    }) {
      const res = await trpc.materials.create.mutate(data);
      return {
        success: true,
        data: res,
      };
    },
  },

  // Revision Notes via tRPC
  revision: {
    async list() {
      const data = await trpc.revision.list.query();
      return {
        success: true,
        data: (data as any[]) || [],
      };
    },

    async create(data: any) {
      const res = await trpc.revision.create.mutate(data);
      return {
        success: true,
        data: res,
      };
    },
  },

  // Test Papers via tRPC
  testPapers: {
    async list() {
      const data = await trpc.testPapers.list.query();
      return {
        success: true,
        data: (data as any[]) || [],
      };
    },

    async create(data: any) {
      const res = await trpc.testPapers.create.mutate(data);
      return {
        success: true,
        data: res,
      };
    },
  },
};
