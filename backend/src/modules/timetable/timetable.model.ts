/**
 * Timetable Domain Model
 * Encapsulates batch slots, MWF/TTS day cycles, and room allocations.
 */

export type DayCycle = "MWF" | "TTS";
export type ClassLevel = "9th" | "10th" | "11th" | "12th";
export type BatchKey = "batchA" | "batchB";

export interface SlotClassSchedule {
  batchA: string;
  batchB: string;
}

export interface TimetableSlotModel {
  slotId: number;
  slotLabel: string;
  time: string;
  classes: Record<ClassLevel, SlotClassSchedule>;
  room: string;
}

export type TimetableScheduleModel = Record<DayCycle, TimetableSlotModel[]>;
