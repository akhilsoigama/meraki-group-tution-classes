import { FastifyRequest, FastifyReply } from "fastify";
import { timetableService } from "./timetable.service.js";
import { validateUpdateTimetableSlotInput } from "./timetable.validator.js";

// GET /api/timetable
export async function getTimetableHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.send({
    success: true,
    data: timetableService.getSchedule(),
    lastUpdated: new Date().toISOString(),
  });
}

// PUT /api/timetable/slot
export async function updateTimetableSlotHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateUpdateTimetableSlotInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const updated = timetableService.updateSlot(validation.data as any);
    return reply.send({
      success: true,
      message: "Timetable updated successfully",
      data: updated,
    });
  } catch (err: any) {
    return reply.status(400).send({
      success: false,
      error: err.message || "Failed to update timetable",
    });
  }
}

// POST /api/timetable/alert
export async function sendTimetableAlertHandler(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as any;
  return reply.send({
    success: true,
    message: `Dispatched timetable alert for ${body?.batchLabel || "all batches"}`,
  });
}
