import { trpc } from "../../../lib/trpc";

export interface StudentScoreRecord {
  id: number;
  testId?: number;
  testName: string;
  testType: string;
  subject: string;
  totalMarks: string | number;
  testDate: string;
  marksObtained: string | number;
  remark?: string;
  notes?: string | null;
}

export const studentMarksApi = {
  async getByStudent(studentId: number): Promise<StudentScoreRecord[]> {
    const res = await trpc.tests.byStudent.query(studentId);
    return (res as StudentScoreRecord[]) || [];
  },
};
