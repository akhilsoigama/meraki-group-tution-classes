import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { appLogger } from "./logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const uploadsBaseDir = path.resolve(__dirname, "../../../uploads");

/**
 * Saves a base64 encoded data URI to disk inside uploads/<subfolder>/
 * Returns the public relative static URL (e.g. /uploads/<subfolder>/file_123.pdf)
 */
export async function saveBase64File(
  dataUrl?: string | null,
  subfolder: string = "general",
  prefix: string = "doc"
): Promise<string | null> {
  if (!dataUrl) return null;
  if (!dataUrl.startsWith("data:")) {
    return dataUrl;
  }
  const matches = dataUrl.match(/^data:([A-Za-z0-9.+\-\/]+)(?:;[^;,]+)*;base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("Invalid file upload encoding. Expected valid base64 data URI.");
  }
  const mimeType = matches[1].toLowerCase();
  const base64Data = matches[2];
  let extension = "";
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    extension = ".jpg";
  } else if (mimeType === "image/png") {
    extension = ".png";
  } else if (mimeType === "image/webp") {
    extension = ".webp";
  } else if (mimeType === "application/pdf") {
    extension = ".pdf";
  } else {
    throw new Error(
      `Unsupported file type '${mimeType}'. Only PDF, JPG, PNG, and WEBP uploads are allowed.`
    );
  }

  const subDir = path.join(uploadsBaseDir, subfolder);
  if (!fs.existsSync(subDir)) {
    fs.mkdirSync(subDir, { recursive: true });
  }

  const fileName = `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000000)}${extension}`;
  const filePath = path.join(subDir, fileName);
  // Non-blocking async write — does NOT block Node.js event loop
  await fs.promises.writeFile(filePath, Buffer.from(base64Data, "base64"));
  appLogger.info(`Saved physical file: /uploads/${subfolder}/${fileName}`);

  return `/uploads/${subfolder}/${fileName}`;
}

/**
 * Deletes a physical file from uploads directory if it starts with /uploads/
 */
export function deletePhysicalFile(fileUrl?: string | null): boolean {
  if (!fileUrl || !fileUrl.startsWith("/uploads/")) {
    return false;
  }
  try {
    const relativePath = fileUrl.replace(/^\/uploads\//, "");
    const localFile = path.join(uploadsBaseDir, relativePath);
    if (fs.existsSync(localFile)) {
      fs.unlinkSync(localFile);
      appLogger.info(`Unlinked physical file: ${localFile}`);
      return true;
    }
  } catch (err) {
    appLogger.error(`Failed to delete physical file: ${fileUrl}`, err);
  }
  return false;
}
