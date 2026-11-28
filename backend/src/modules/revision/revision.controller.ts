import { FastifyRequest, FastifyReply } from "fastify";
import { revisionService } from "./revision.service.js";
import { validateCreateRevisionInput } from "./revision.validator.js";

export async function listRevisionHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.send({ success: true, data: revisionService.listNotes() });
}

export async function createRevisionHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateRevisionInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  const record = revisionService.createNote(validation.data as any);
  return reply.status(201).send({ success: true, data: record });
}
