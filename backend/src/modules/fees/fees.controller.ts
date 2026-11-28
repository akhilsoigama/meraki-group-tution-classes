import { FastifyRequest, FastifyReply } from "fastify";
import { feesService } from "./fees.service.js";
import { validateCollectFeeInput } from "./fees.validator.js";

// GET /api/fees
export async function getFeesHandler(request: FastifyRequest, reply: FastifyReply) {
  const { month, status } = (request.query as { month?: string; status?: string }) || {};
  const feeRecords = await feesService.listFees({ month, status });
  return reply.send({ success: true, data: feeRecords || [] });
}

// POST /api/fees/collect
export async function collectFeeHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCollectFeeInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const updated = await feesService.collectFee(validation.data as any);
    return reply.send({
      success: true,
      message: "Installment payment recorded successfully",
      data: updated,
    });
  } catch (err: any) {
    return reply.status(500).send({
      success: false,
      error: err.message || "Failed to record payment",
    });
  }
}

// GET /api/fees/student/:studentId
export async function getStudentFeesHandler(request: FastifyRequest, reply: FastifyReply) {
  const { studentId: paramId } = (request.params as { studentId: string }) || {};
  const studentId = parseInt(paramId, 10);
  if (isNaN(studentId)) {
    return reply.status(400).send({ success: false, error: "Invalid student ID" });
  }

  const receipts = await feesService.getStudentFees(studentId);
  return reply.send({ success: true, data: receipts || [] });
}

// POST /api/fees/reminder/:id
export async function generateFeeReminderHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id: paramId } = (request.params as { id: string }) || {};
  const feeId = parseInt(paramId, 10);
  if (isNaN(feeId)) {
    return reply.status(400).send({ success: false, error: "Invalid fee record ID" });
  }

  try {
    const reminder = await feesService.generateFeeReminder(feeId);
    return reply.send({
      success: true,
      ...reminder,
    });
  } catch (err: any) {
    return reply.status(404).send({
      success: false,
      error: err.message || "Fee installment record not found",
    });
  }
}
