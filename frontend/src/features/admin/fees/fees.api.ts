import { trpc } from "../../../lib/trpc";
import { FeeRecord, CollectFeeDTO } from "@meraki/shared";

export const feesApi = {
  async list(params?: { month?: string; status?: string }) {
    const data = await trpc.fees.list.query(params || {});
    return {
      success: true,
      data: (data as unknown as FeeRecord[]) || [],
    };
  },

  async collect(data: CollectFeeDTO) {
    const res = await trpc.fees.collect.mutate(data);
    return {
      success: true,
      message: "Fee payment collected successfully",
      data: res as unknown as FeeRecord,
    };
  },

  async getStudentFees(studentId: number | string) {
    const data = await trpc.fees.byStudent.query(Number(studentId));
    return {
      success: true,
      data: (data as unknown as FeeRecord[]) || [],
    };
  },

  async generateReminder(feeId: number | string) {
    const res = await trpc.fees.generateReminder.mutate(Number(feeId));
    return {
      success: true,
      recipientPhone: (res as any)?.recipientPhone || "",
      dueDate: (res as any)?.dueDate,
      message: (res as any)?.message || "",
      whatsappUrl: (res as any)?.whatsappUrl || "",
    };
  },
};
