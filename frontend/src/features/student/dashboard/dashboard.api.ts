import { trpc } from "../../../lib/trpc";

export interface StudentDashboardSummary {
  attendanceRate: string;
  classesAttended: number;
  totalClasses: number;
  liveSlot1: string;
  liveSlot2: string;
  activeCycle: string;
  worksheetsCount: number;
  latestTestScore: string;
  latestTestName: string;
  latestAnnouncement: string;
}

export const studentDashboardApi = {
  async getSummary(params: {
    studentId: number;
    className: string;
    batch: string;
  }): Promise<StudentDashboardSummary> {
    const { studentId, className, batch } = params;
    const batchKey = /(batch\s*b|\bB\b)/i.test(batch) ? "batchB" : "batchA";

    const now = new Date();
    const day = now.getDay();
    const isSunday = day === 0;
    const isTTS = day === 2 || day === 4 || day === 6;
    const activeCycle = isSunday ? "SUNDAY" : isTTS ? "TTS" : "MWF";

    const [attendanceRes, timetableRes, worksheetsRes, announcementsRes, marksRes] =
      await Promise.allSettled([
        trpc.attendance.byStudent.query(studentId),
        trpc.timetable.get.query(),
        trpc.worksheets.list.query(className),
        trpc.announcements.list.query(),
        trpc.tests.byStudent.query(studentId),
      ]);

    let attendanceRate = "—";
    let classesAttended = 0;
    let totalClasses = 0;

    if (attendanceRes.status === "fulfilled" && attendanceRes.value) {
      const d = attendanceRes.value as any;
      if (d.totalClasses > 0) {
        attendanceRate = d.rate || "0%";
        classesAttended = d.present || 0;
        totalClasses = d.totalClasses || 0;
      }
    }

    let liveSlot1 = "Not scheduled";
    let liveSlot2 = "Not scheduled";
    if (!isSunday && timetableRes.status === "fulfilled" && timetableRes.value) {
      const tData = timetableRes.value as any;
      const cycleSlots = tData[activeCycle] || [];
      if (cycleSlots[0]?.classes?.[className]?.[batchKey]) {
        liveSlot1 = cycleSlots[0].classes[className][batchKey];
      }
      if (cycleSlots[1]?.classes?.[className]?.[batchKey]) {
        liveSlot2 = cycleSlots[1].classes[className][batchKey];
      }
    } else if (isSunday) {
      liveSlot1 = "Sunday Off";
      liveSlot2 = "Grand Tests / Workshops";
    }

    let worksheetsCount = 0;
    if (worksheetsRes.status === "fulfilled" && Array.isArray(worksheetsRes.value)) {
      worksheetsCount = worksheetsRes.value.length;
    }

    let latestAnnouncement = "";
    if (announcementsRes.status === "fulfilled" && Array.isArray(announcementsRes.value) && announcementsRes.value.length > 0) {
      latestAnnouncement = (announcementsRes.value[0] as any).title || "";
    }

    let latestTestScore = "—";
    let latestTestName = "No tests recorded yet";
    if (marksRes.status === "fulfilled" && Array.isArray(marksRes.value) && marksRes.value.length > 0) {
      const m = marksRes.value[0] as any;
      latestTestScore = `${m.marksObtained ?? 0} / ${m.totalMarks ?? 0}`;
      latestTestName = m.testName || "Class Test";
    }

    return {
      attendanceRate,
      classesAttended,
      totalClasses,
      liveSlot1,
      liveSlot2,
      activeCycle,
      worksheetsCount,
      latestTestScore,
      latestTestName,
      latestAnnouncement,
    };
  },
};
