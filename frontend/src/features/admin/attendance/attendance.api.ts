import { trpc } from "../../../lib/trpc";
import {
  AttendanceRecord,
  RecordBulkAttendanceDTO,
  StandardOverviewItem,
  AttendanceSessionSummaryItem,
} from "@meraki/shared";

export const attendanceApi = {
  async getStandardsOverview(): Promise<StandardOverviewItem[]> {
    const res = await trpc.attendance.getStandardsOverview.query();
    return (res as StandardOverviewItem[]) || [];
  },

  async getSessionsSummary(params?: { standard?: string; batch?: string }): Promise<AttendanceSessionSummaryItem[]> {
    const res = await trpc.attendance.getSessionsSummary.query({
      standard: params?.standard || "ALL",
      batch: params?.batch || "ALL",
    });
    return (res as AttendanceSessionSummaryItem[]) || [];
  },

  async list(params?: { date?: string; batch?: string }) {
    const date = params?.date || new Date().toISOString().split("T")[0];
    const res = await trpc.attendance.getByDate.query({
      date,
      batch: params?.batch,
    });
    return {
      success: true,
      date,
      data: ((res as any)?.records as AttendanceRecord[]) || [],
    };
  },

  async recordBulk(data: RecordBulkAttendanceDTO) {
    const res = await trpc.attendance.recordBulk.mutate(data);
    return {
      success: true,
      message: (res as any)?.message || "Bulk attendance marked successfully",
    };
  },

  async getStudentAttendance(studentId: number | string) {
    const data = await trpc.attendance.byStudent.query(Number(studentId));
    return {
      success: true,
      data,
    };
  },

  getStudent: (studentId: number | string) => attendanceApi.getStudentAttendance(studentId),
};
