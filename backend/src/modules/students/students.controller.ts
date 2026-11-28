import { FastifyRequest, FastifyReply } from "fastify";
import { studentsService } from "./students.service.js";
import { validateCreateStudentInput, validateUpdateStudentInput } from "./students.validator.js";

// GET /api/students
export async function getStudentsHandler(request: FastifyRequest, reply: FastifyReply) {
  const { batch, search } = (request.query as { batch?: string; search?: string }) || {};
  const students = await studentsService.listStudents({ batch, search });

  return reply.send({
    success: true,
    data: students || [],
    count: (students || []).length,
  });
}

// GET /api/students/:id
export async function getStudentByIdHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = (request.params as { id: string }) || {};
  const studentId = parseInt(id, 10);
  if (isNaN(studentId)) {
    return reply.status(400).send({ success: false, error: "Invalid student ID" });
  }

  const student = await studentsService.getStudentById(studentId);
  if (!student) {
    return reply.status(404).send({ success: false, error: "Student not found" });
  }

  return reply.send({ success: true, data: student });
}

// POST /api/students
export async function createStudentHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateStudentInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const created = await studentsService.createStudent(validation.data as any);
    return reply.status(201).send({
      success: true,
      message: "Student enrolled successfully with standard 6-month fee schedule",
      data: created,
    });
  } catch (err: any) {
    return reply.status(400).send({
      success: false,
      error: err.message || "Failed to create student",
    });
  }
}

// PUT /api/students/:id
export async function updateStudentHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = (request.params as { id: string }) || {};
  const studentId = parseInt(id, 10);
  if (isNaN(studentId)) {
    return reply.status(400).send({ success: false, error: "Invalid student ID" });
  }

  const validation = await validateUpdateStudentInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const updated = await studentsService.updateStudent(studentId, validation.data as any);
    return reply.send({
      success: true,
      message: "Student profile updated successfully",
      data: updated,
    });
  } catch (err: any) {
    return reply.status(400).send({
      success: false,
      error: err.message || "Failed to update student",
    });
  }
}

// DELETE /api/students/:id
export async function deleteStudentHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = (request.params as { id: string }) || {};
  const studentId = parseInt(id, 10);
  if (isNaN(studentId)) {
    return reply.status(400).send({ success: false, error: "Invalid student ID" });
  }

  try {
    await studentsService.deleteStudent(studentId);
    return reply.send({
      success: true,
      message: "Student profile deleted successfully",
    });
  } catch (err: any) {
    return reply.status(400).send({
      success: false,
      error: err.message || "Failed to delete student",
    });
  }
}
