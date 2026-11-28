import "dotenv/config";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "../plugins/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
  const migrationsFolder = path.resolve(__dirname, "../../drizzle/migrations");
  const journalFile = path.join(migrationsFolder, "meta/_journal.json");

  if (!fs.existsSync(journalFile)) {
    console.error("⚠️  [Drizzle] No migration files found in 'drizzle/migrations/'.");

    process.exit(1);
  }

  console.log("🚀 [Drizzle] Starting database migrations...");
  try {
    await migrate(db, { migrationsFolder });
    console.log("✅ [Drizzle] All migrations applied successfully!");
  } catch (error) {
    console.error("❌ [Drizzle] Migration failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigrations();
