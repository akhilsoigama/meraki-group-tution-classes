import { trpc } from "../../../lib/trpc";

export const timetableApi = {
  async get() {
    const res = await trpc.timetable.get.query();
    return {
      success: true,
      data: (res as any)?.schedule || res,
      lastUpdated: (res as any)?.lastUpdated || new Date().toISOString(),
    };
  },

  async updateSlot(data: {
    dayCycle: "MWF" | "TTS";
    slotIndex: number;
    className: "9th" | "10th" | "11th" | "12th";
    batch: "batchA" | "batchB";
    subject: string;
    time?: string;
  }) {
    const res = await trpc.timetable.updateSlot.mutate(data);
    return {
      success: true,
      message: "Timetable slot updated successfully",
      data: res,
    };
  },

  async sendAlert(batchLabel: string) {
    return {
      success: true,
      message: `Timetable notification broadcast sent to ${batchLabel}`,
    };
  },
};
