import { trpc } from "../../../lib/trpc";

export const marksApi = {
  async listTests(params?: { batch?: string; subject?: string; testType?: string }) {
    const data = await trpc.tests.list.query(params || {});
    return {
      success: true,
      data: (data as any[]) || [],
    };
  },

  async createTest(data: {
    testName: string;
    testType: "CT" | "GT";
    subject: string;
    batch: string;
    totalMarks: string | number;
    testDate: string;
  }) {
    const res = await trpc.tests.create.mutate(data);
    return {
      success: true,
      message: "Test created successfully",
      data: res,
    };
  },

  async updateTest(
    testId: number | string,
    data: Partial<{
      testName: string;
      testType: "CT" | "GT";
      subject: string;
      batch: string;
      totalMarks: string | number;
      testDate: string;
    }>
  ) {
    const res = await trpc.tests.update.mutate({ id: Number(testId), data });
    return {
      success: true,
      message: "Test updated successfully",
      data: res,
    };
  },

  async deleteTest(testId: number | string) {
    await trpc.tests.delete.mutate(Number(testId));
    return {
      success: true,
      message: "Test deleted successfully",
    };
  },

  // Compatibility aliases
  list: (params?: { batch?: string; subject?: string; testType?: string }) =>
    marksApi.listTests(params),
  create: (data: any) => marksApi.createTest(data),
  update: (testId: number | string, data: any) => marksApi.updateTest(testId, data),
  delete: (testId: number | string) => marksApi.deleteTest(testId),

  async getMarks(testId: number | string) {
    const res = await trpc.tests.getMarks.query(Number(testId));
    const marks = Array.isArray((res as any)?.marks) ? (res as any).marks : Array.isArray(res) ? res : [];
    const test = (res as any)?.test;
    return {
      success: true,
      data: marks,
      test,
    };
  },

  async recordMarks(testId: number | string, marks: any[]) {
    await trpc.tests.recordMarks.mutate({ testId: Number(testId), marks });
    return {
      success: true,
      message: "Marks recorded successfully",
    };
  },

  async getStudentMarks(studentId: number | string) {
    const data = await trpc.tests.byStudent.query(Number(studentId));
    return {
      success: true,
      data: (data as any[]) || [],
    };
  },
};
