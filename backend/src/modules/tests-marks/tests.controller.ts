import { FastifyRequest, FastifyReply } from "fastify";
import { testsService } from "./tests.service.js";
import { validateCreateTestInput, validateRecordMarksInput } from "./tests.validator.js";

// GET /api/tests
export async function getTestsHandler(request: FastifyRequest, reply: FastifyReply) {
  const { batch, subject, testType } =
    (request.query as { batch?: string; subject?: string; testType?: string }) || {};
  const tests = await testsService.listTests({ batch, subject, testType });
  return reply.send({ success: true, data: tests });
}

// POST /api/tests
export async function createTestHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateTestInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const newTest = await testsService.createTest(validation.data as any);
    return reply.status(201).send({ success: true, data: newTest });
  } catch (err: any) {
    return reply.status(500).send({
      success: false,
      error: err.message || "Failed to create test in database",
    });
  }
}

// PUT /api/tests/:testId
export async function updateTestHandler(request: FastifyRequest, reply: FastifyReply) {
  const { testId: paramId } = (request.params as { testId: string }) || {};
  const testId = parseInt(paramId, 10);
  if (isNaN(testId)) return reply.status(400).send({ success: false, error: "Invalid test ID" });

  const updated = await testsService.updateTest(testId, request.body as any);
  if (!updated) return reply.status(404).send({ success: false, error: "Test not found" });

  return reply.send({ success: true, data: updated, message: "Test updated successfully" });
}

// DELETE /api/tests/:testId
export async function deleteTestHandler(request: FastifyRequest, reply: FastifyReply) {
  const { testId: paramId } = (request.params as { testId: string }) || {};
  const testId = parseInt(paramId, 10);
  if (isNaN(testId)) return reply.status(400).send({ success: false, error: "Invalid test ID" });

  await testsService.deleteTest(testId);
  return reply.send({ success: true, message: "Test deleted successfully" });
}

// GET /api/tests/:testId/marks
export async function getTestMarksHandler(request: FastifyRequest, reply: FastifyReply) {
  const { testId: paramId } = (request.params as { testId: string }) || {};
  const testId = parseInt(paramId, 10);
  if (isNaN(testId)) return reply.status(400).send({ success: false, error: "Invalid test ID" });

  const data = await testsService.getTestMarks(testId);
  if (!data) return reply.status(404).send({ success: false, error: "Test not found" });

  return reply.send({ success: true, data });
}

// GET /api/tests/student/:studentId
export async function getStudentMarksHandler(request: FastifyRequest, reply: FastifyReply) {
  const { studentId: paramId } = (request.params as { studentId: string }) || {};
  const studentId = parseInt(paramId, 10);
  if (isNaN(studentId)) return reply.status(400).send({ success: false, error: "Invalid student ID" });

  const data = await testsService.getStudentMarks(studentId);
  return reply.send({ success: true, data });
}

// POST /api/tests/:testId/marks
export async function recordTestMarksHandler(request: FastifyRequest, reply: FastifyReply) {
  const { testId: paramId } = (request.params as { testId: string }) || {};
  const testId = parseInt(paramId, 10);
  if (isNaN(testId)) return reply.status(400).send({ success: false, error: "Invalid test ID" });

  const body = request.body as any;
  const validation = await validateRecordMarksInput({
    testId,
    marks: body?.marks || body,
  });

  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const result = await testsService.recordTestMarks(testId, validation.data.marks as any);
    return reply.send({
      success: true,
      message: `Recorded marks for ${result.count} students`,
    });
  } catch (err: any) {
    return reply.status(500).send({
      success: false,
      error: err.message || "Failed to record test marks",
    });
  }
}
