import { FastifyRequest, FastifyReply } from "fastify";
import { testPapersService } from "./test-papers.service.js";
import { validateCreateTestPaperInput } from "./test-papers.validator.js";

export async function listTestPapersHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.send({ success: true, data: testPapersService.listPapers() });
}

export async function createTestPaperHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateTestPaperInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  const record = testPapersService.createPaper(validation.data as any);
  return reply.status(201).send({ success: true, data: record });
}
