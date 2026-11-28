import { trpc } from "../../../lib/trpc";
import { CreateStudentDTO, UpdateStudentDTO, StudentProfile } from "@meraki/shared";

export const studentsApi = {
  async list(params?: { batch?: string; search?: string }) {
    const data = await trpc.students.list.query(params || {});
    return {
      success: true,
      data: (data as any) || [],
      count: (data as any)?.length || 0,
    };
  },

  async getById(id: number | string) {
    const data = await trpc.students.byId.query(Number(id));
    return {
      success: true,
      data: data as StudentProfile,
    };
  },

  async create(data: CreateStudentDTO) {
    const res = await trpc.students.create.mutate(data);
    return {
      success: true,
      message: "Student enrolled successfully",
      data: res as StudentProfile,
    };
  },

  async update(id: number | string, data: UpdateStudentDTO) {
    const res = await trpc.students.update.mutate({ id: Number(id), data });
    return {
      success: true,
      message: "Student profile updated successfully",
      data: res as StudentProfile,
    };
  },

  async delete(id: number | string) {
    await trpc.students.delete.mutate(Number(id));
    return {
      success: true,
      message: "Student deleted successfully",
    };
  },
};
