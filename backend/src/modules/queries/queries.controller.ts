import { FastifyRequest, FastifyReply } from "fastify";
import { queriesService } from "./queries.service.js";
import { validateCreateQueryInput, validateResolveQueryInput } from "./queries.validator.js";

// GET /api/queries
export async function listQueriesHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.send({ success: true, data: queriesService.listQueries() });
}

// POST /api/queries
export async function createQueryHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateQueryInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  const newQuery = queriesService.createQuery({
    studentName: (request.user as any)?.name || "Student",
    rollNo: validation.data.rollNo,
    className: validation.data.className,
    subject: validation.data.subject,
    question: validation.data.question,
  });

  return reply.status(201).send({ success: true, data: newQuery });
}

// POST /api/queries/:id/resolve
export async function resolveQueryHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const queryId = Number(id);
  if (isNaN(queryId)) {
    return reply.status(400).send({ success: false, error: "Invalid query ID" });
  }

  const body = request.body as any;
  const validation = await validateResolveQueryInput({
    queryId,
    reply: body?.reply || "",
  });

  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const resolved = queriesService.resolveQuery(queryId, validation.data.reply);
    return reply.send({ success: true, data: resolved });
  } catch (err: any) {
    return reply.status(404).send({ success: false, error: err.message || "Query not found" });
  }
}
