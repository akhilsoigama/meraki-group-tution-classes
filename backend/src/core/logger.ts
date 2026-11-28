import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure logs directory exists at backend root (ignored by git)
const logsDir = path.resolve(__dirname, "../../logs");
if (!fs.existsSync(logsDir)) {
  try {
    fs.mkdirSync(logsDir, { recursive: true });
  } catch {
    // Ignore in read-only environments
  }
}

const appLogStream = fs.createWriteStream(path.join(logsDir, "app.log"), { flags: "a" });
const errorLogStream = fs.createWriteStream(path.join(logsDir, "error.log"), { flags: "a" });

function formatLogMessage(level: "INFO" | "WARN" | "ERROR" | "DEBUG", message: string, meta?: any): string {
  const timestamp = new Date().toISOString();
  const metaString = meta ? ` | ${typeof meta === "object" ? JSON.stringify(meta) : String(meta)}` : "";
  return `[${timestamp}] [${level}] ${message}${metaString}\n`;
}

export const appLogger = {
  info(message: string, meta?: any) {
    const formatted = formatLogMessage("INFO", message, meta);
    appLogStream.write(formatted);
    if (process.env.NODE_ENV !== "production") {
      console.log(`\x1b[36m[INFO]\x1b[0m ${message}`, meta || "");
    }
  },

  warn(message: string, meta?: any) {
    const formatted = formatLogMessage("WARN", message, meta);
    appLogStream.write(formatted);
    console.warn(`\x1b[33m[WARN]\x1b[0m ${message}`, meta || "");
  },

  error(message: string, err?: any) {
    const formatted = formatLogMessage("ERROR", message, err?.stack || err);
    errorLogStream.write(formatted);
    appLogStream.write(formatted);
    console.error(`\x1b[31m[ERROR]\x1b[0m ${message}`, err || "");
  },

  debug(message: string, meta?: any) {
    if (process.env.NODE_ENV === "development") {
      const formatted = formatLogMessage("DEBUG", message, meta);
      appLogStream.write(formatted);
      console.debug(`\x1b[90m[DEBUG]\x1b[0m ${message}`, meta || "");
    }
  },
};
