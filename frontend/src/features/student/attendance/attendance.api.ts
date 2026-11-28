import { trpc } from "../../../lib/trpc";

export interface StudentAttendancePayload {
  student: {
    id: number;
    name: string;
    rollNo?: string;
    standard?: string;
    batch?: string;
  };
  totalClasses: number;
  present: number;
  absent: number;
  late: number;
  rate: string;
  logs: Array<{
    id?: number;
    date: string;
    status: "PRESENT" | "ABSENT" | "LATE" | string;
    remark?: string | null;
  }>;
}

export const studentAttendanceApi = {
  async getByStudent(studentId: number): Promise<StudentAttendancePayload> {
    const res = await trpc.attendance.byStudent.query(studentId);
    return res as unknown as StudentAttendancePayload;
  },
};
