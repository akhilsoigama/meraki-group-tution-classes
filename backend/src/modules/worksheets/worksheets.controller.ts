import { FastifyRequest, FastifyReply } from "fastify";
import path from "path";
import fs from "fs";
import { pipeline } from "stream/promises";
import { fileURLToPath } from "url";
import { worksheetsService } from "./worksheets.service.js";
import { validateWorksheetMetadataInput } from "./worksheets.validator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "../../../../uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// GET /api/worksheets
export async function listWorksheetsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = request.query as { className?: string };
  try {
    const worksheets = await worksheetsService.listWorksheets(query.className);
    return reply.send({ success: true, data: worksheets });
  } catch (err: any) {
    return reply.status(500).send({ success: false, error: err.message || "Database query failed" });
  }
}

// POST /api/worksheets (Multipart file upload or JSON payload)
export async function uploadWorksheetHandler(request: FastifyRequest, reply: FastifyReply) {
  let className = "";
  let chapter = "";
  let title = "";
  let fileUrl = "";
  let fileSize = "";

  const isMultipart = typeof (request as any).isMultipart === "function" ? (request as any).isMultipart() : false;

  if (isMultipart) {
    const parts = (request as any).parts();
    for await (const part of parts) {
      if (part.type === "file" || part.file) {
        if (part.filename && part.filename.trim() !== "") {
          const rawFilename = part.filename || "worksheet.pdf";
          const ext = path.extname(rawFilename) || ".pdf";
          const safeBase = path.basename(rawFilename, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
          const uniqueName = `worksheet-${Date.now()}-${safeBase}${ext}`;
          const savePath = path.join(uploadsDir, uniqueName);

          const writeStream = fs.createWriteStream(savePath);
          await pipeline(part.file, writeStream);

          const stats = fs.statSync(savePath);
          const mb = (stats.size / (1024 * 1024)).toFixed(1);
          fileSize = `${mb} MB`;
          fileUrl = `/uploads/${uniqueName}`;
        } else if (part.file) {
          part.file.resume();
        }
      } else {
        if (part.fieldname === "className") className = String(part.value || "").trim();
        if (part.fieldname === "chapter") chapter = String(part.value || "").trim();
        if (part.fieldname === "title") title = String(part.value || "").trim();
      }
    }
  } else {
    const body = request.body as any;
    className = String(body?.className || "").trim();
    chapter = String(body?.chapter || "").trim();
    title = String(body?.title || "").trim();
    fileUrl = body?.fileUrl || "";
    fileSize = body?.fileSize || "";
  }

  const validation = await validateWorksheetMetadataInput({
    className,
    chapter,
    title,
    fileUrl,
    fileSize,
  });

  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  try {
    const inserted = await worksheetsService.createWorksheet(validation.data as any);
    return reply.status(201).send({ success: true, data: inserted });
  } catch (err: any) {
    return reply.status(500).send({ success: false, error: err.message || "Failed to save worksheet" });
  }
}

// DELETE /api/worksheets/:id
export async function deleteWorksheetHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const numId = Number(id);
  if (isNaN(numId)) {
    return reply.status(400).send({ success: false, error: "Invalid worksheet ID" });
  }

  try {
    await worksheetsService.deleteWorksheet(numId);
    return reply.send({ success: true, message: "Worksheet deleted successfully" });
  } catch (err: any) {
    return reply.status(500).send({ success: false, error: err.message || "Failed to delete worksheet" });
  }
}

// PUT /api/worksheets/:id
export async function updateWorksheetHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const numId = Number(id);
  if (isNaN(numId)) {
    return reply.status(400).send({ success: false, error: "Invalid worksheet ID" });
  }

  const existing = await worksheetsService.getWorksheetById(numId);
  if (!existing) {
    return reply.status(404).send({ success: false, error: "Worksheet not found" });
  }

  let className = existing.className;
  let chapter = existing.chapter;
  let title = existing.title;
  let fileUrl = existing.fileUrl || "";
  let fileSize = existing.fileSize || "";

  const isMultipart = typeof (request as any).isMultipart === "function" ? (request as any).isMultipart() : false;

  if (isMultipart) {
    const parts = (request as any).parts();
    for await (const part of parts) {
      if (part.type === "file" || part.file) {
        if (part.filename && part.filename.trim() !== "") {
          const rawFilename = part.filename || "worksheet.pdf";
          const ext = path.extname(rawFilename) || ".pdf";
          const safeBase = path.basename(rawFilename, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
          const uniqueName = `worksheet-${Date.now()}-${safeBase}${ext}`;
          const savePath = path.join(uploadsDir, uniqueName);

          const writeStream = fs.createWriteStream(savePath);
          await pipeline(part.file, writeStream);

          const stats = fs.statSync(savePath);
          const mb = (stats.size / (1024 * 1024)).toFixed(1);
          const newFileSize = `${mb} MB`;
          const newFileUrl = `/uploads/${uniqueName}`;

          if (fileUrl && fileUrl !== newFileUrl) {
            const oldLocal = path.join(uploadsDir, path.basename(fileUrl));
            if (fs.existsSync(oldLocal)) { try { fs.unlinkSync(oldLocal); } catch {} }
          }
          fileUrl = newFileUrl;
          fileSize = newFileSize;
        } else if (part.file) {
          part.file.resume();
        }
      } else {
        if (part.fieldname === "className" && part.value) className = String(part.value).trim();
        if (part.fieldname === "chapter" && part.value) chapter = String(part.value).trim();
        if (part.fieldname === "title" && part.value) title = String(part.value).trim();
      }
    }
  } else {
    const body = request.body as any;
    if (body?.className) className = String(body.className).trim();
    if (body?.chapter) chapter = String(body.chapter).trim();
    if (body?.title) title = String(body.title).trim();
  }

  try {
    const updated = await worksheetsService.updateWorksheet(numId, {
      className,
      chapter,
      title,
      fileUrl,
      fileSize,
    });

    return reply.send({ success: true, data: updated, message: "Worksheet updated successfully" });
  } catch (err: any) {
    return reply.status(500).send({ success: false, error: err.message || "Failed to update worksheet" });
  }
}
