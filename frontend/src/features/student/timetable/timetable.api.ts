import { trpc } from "../../../lib/trpc";
import { TimetableGridData } from "@meraki/shared";

export const studentTimetableApi = {
  async get(): Promise<TimetableGridData> {
    const res = await trpc.timetable.get.query();
    return res as TimetableGridData;
  },
};
