import { FastifyRequest, FastifyReply } from "fastify";
import { materialsService } from "./materials.service.js";
import { validateCreateMaterialInput } from "./materials.validator.js";

// GET /api/materials
export async function getMaterialsHandler(request: FastifyRequest, reply: FastifyReply) {
  const { subject, batch } = (request.query as { subject?: string; batch?: string }) || {};
  const materials = await materialsService.listMaterials({ subject, batch });
  return reply.send({ success: true, data: materials });
}

// POST /api/materials
export async function createMaterialHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateMaterialInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const record = await materialsService.createMaterial(validation.data as any);
    return reply.status(201).send({ success: true, data: record });
  } catch (err: any) {
    return reply.status(500).send({
      success: false,
      error: err.message || "Failed to create material",
    });
  }
}
