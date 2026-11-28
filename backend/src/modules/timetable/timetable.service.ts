import { eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { timetableTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { TimetableScheduleModel, DayCycle, ClassLevel, BatchKey } from "./timetable.model.js";

// Standard Master Timetable Schedule
export const defaultTimetableSchedule: TimetableScheduleModel = {
  MWF: [
    {
      slotId: 1,
      slotLabel: "Slot A",
      time: "3:30 PM - 5:30 PM",
      classes: {
        "9th": { batchA: "Mathematics", batchB: "Science (Physics / Chem)" },
        "10th": { batchA: "Social Science (S.S)", batchB: "English" },
        "11th": { batchA: "Mathematics / Biology", batchB: "Mathematics / Biology" },
        "12th": { batchA: "Physics", batchB: "Chemistry" },
      },
      room: "Hall 1",
    },
    {
      slotId: 2,
      slotLabel: "Slot B",
      time: "5:30 PM - 7:30 PM",
      classes: {
        "9th": { batchA: "Social Science (S.S)", batchB: "English" },
        "10th": { batchA: "Mathematics", batchB: "Science (Physics / Chem)" },
        "11th": { batchA: "Physics", batchB: "Chemistry" },
        "12th": { batchA: "Revision & Doubt Clearing", batchB: "Mathematics / Biology" },
      },
      room: "Hall 2",
    },
  ],
  TTS: [
    {
      slotId: 1,
      slotLabel: "Slot A",
      time: "3:30 PM - 5:30 PM",
      classes: {
        "9th": { batchA: "Science (Physics / Chem)", batchB: "Mathematics" },
        "10th": { batchA: "English", batchB: "Social Science (S.S)" },
        "11th": { batchA: "Chemistry", batchB: "Physics" },
        "12th": { batchA: "Mathematics / Biology", batchB: "Mathematics / Biology" },
      },
      room: "Hall 1",
    },
    {
      slotId: 2,
      slotLabel: "Slot B",
      time: "5:30 PM - 7:30 PM",
      classes: {
        "9th": { batchA: "English", batchB: "Social Science (S.S)" },
        "10th": { batchA: "Science (Physics / Chem)", batchB: "Mathematics" },
        "11th": { batchA: "Revision Session", batchB: "Chemistry" },
        "12th": { batchA: "Chemistry", batchB: "Physics" },
      },
      room: "Hall 2",
    },
  ],
};

export class TimetableService {
  async getSchedule(): Promise<TimetableScheduleModel> {
    return await cacheManager.getOrSet(
      "coaching:timetable:current",
      async () => {
        try {
          const rows = await db.select().from(timetableTable).limit(1);
          if (rows && rows.length > 0) {
            return rows[0].schedule as TimetableScheduleModel;
          }

          // Seed default timetable if table is empty
          const [seeded] = await db
            .insert(timetableTable)
            .values({
              schedule: defaultTimetableSchedule,
            })
            .returning();

          return seeded.schedule as TimetableScheduleModel;
        } catch (err) {
          appLogger.error("TimetableService.getSchedule error, fallback to default", err);
          return defaultTimetableSchedule;
        }
      },
      300
    );
  }

  async updateSlot(params: {
    dayCycle: DayCycle;
    slotIndex: number;
    className: ClassLevel;
    batch: BatchKey;
    subject: string;
    time?: string;
  }): Promise<TimetableScheduleModel> {
    const { dayCycle, slotIndex, className, batch, subject, time } = params;
    const currentSchedule = await this.getSchedule();
    const cloned: TimetableScheduleModel = JSON.parse(JSON.stringify(currentSchedule));

    const cycle = cloned[dayCycle];
    if (!cycle || !cycle[slotIndex]) {
      throw new Error("Slot not found for the specified day cycle");
    }

    if (cycle[slotIndex].classes[className]) {
      cycle[slotIndex].classes[className][batch] = subject.trim();
    }
    if (time) {
      cycle[slotIndex].time = time.trim();
    }

    const existing = await db.select({ id: timetableTable.id }).from(timetableTable).limit(1);
    if (existing && existing.length > 0) {
      await db
        .update(timetableTable)
        .set({ schedule: cloned, updatedAt: new Date() })
        .where(eq(timetableTable.id, existing[0].id));
    } else {
      await db.insert(timetableTable).values({ schedule: cloned });
    }

    await cacheManager.delPrefix("coaching:timetable");
    appLogger.info(`Updated timetable ${dayCycle} slot ${slotIndex} for ${className} ${batch} -> ${subject}`);
    return cloned;
  }
}

export const timetableService = new TimetableService();
