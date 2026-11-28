import { FastifyRequest, FastifyReply } from "fastify";
import { attendanceService } from "./attendance.service.js";
import { validateBulkAttendanceInput } from "./attendance.validator.js";

// GET /api/attendance
export async function getAttendanceHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = (request.query as { date?: string; batch?: string }) || {};
  const date = query.date || new Date().toISOString().split("T")[0];
  const records = await attendanceService.getAttendance({ date, batch: query.batch });

  return reply.send({ success: true, date, data: records });
}

// POST /api/attendance/bulk
export async function recordBulkAttendanceHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateBulkAttendanceInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const result = await attendanceService.recordBulkAttendance(validation.data as any);
    return reply.send({
      success: true,
      message: `Recorded attendance for ${result.count} students on ${result.date}`,
    });
  } catch (err: any) {
    return reply.status(500).send({
      success: false,
      error: err.message || "Failed to record attendance",
    });
  }
}

// GET /api/attendance/student/:studentId
export async function getStudentAttendanceHandler(request: FastifyRequest, reply: FastifyReply) {
  const { studentId: paramId } = (request.params as { studentId: string }) || {};
  const studentId = parseInt(paramId, 10);
  if (isNaN(studentId)) {
    return reply.status(400).send({ success: false, error: "Invalid student ID" });
  }

  const data = await attendanceService.getStudentAttendance(studentId);
  return reply.send({ success: true, data });
}
