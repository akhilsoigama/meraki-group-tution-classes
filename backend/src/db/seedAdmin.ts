import "dotenv/config";
import bcrypt from "bcrypt";
import { eq, or } from "drizzle-orm";
import { createInterface } from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { db, pool } from "../plugins/db.js";
import { usersTable } from "./schemas/index.js";

/**
 * Interactive / Env-driven one-time Admin bootstrap CLI.
 * Contains zero hardcoded credentials or password hashes.
 * Usage: pnpm --filter coaching-backend seed:admin
 */
async function seedAdmin() {
  const rl = createInterface({ input, output });
  try {
    const existingAdmin = await db
      .select({ id: usersTable.id, name: usersTable.name, phone: usersTable.phone })
      .from(usersTable)
      .where(or(eq(usersTable.role, "TEACHER"), eq(usersTable.role, "ADMIN")))
      .limit(1);

    if (existingAdmin.length > 0) {
      console.log(
        `ℹ Admin user already exists in PostgreSQL (ID ${existingAdmin[0].id}). No changes made.`
      );
      return;
    }

    const name = (
      process.env.ADMIN_SEED_NAME ||
      (await rl.question("Admin Full Name: "))
    ).trim();
    const phone = (
      process.env.ADMIN_SEED_PHONE ||
      (await rl.question("Admin 10-Digit Phone: "))
    ).trim();
    const email = (
      process.env.ADMIN_SEED_EMAIL ||
      (await rl.question("Admin Email (for password reset OTP): "))
    ).trim();
    const plainPassword = (
      process.env.ADMIN_SEED_PASSWORD ||
      (await rl.question("Admin Password (min 8 chars): "))
    ).trim();

    if (name.length < 2) {
      throw new Error("Admin name must be at least 2 characters.");
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      throw new Error("Phone must be a valid 10-digit number.");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("A valid email address is required.");
    }
    if (plainPassword.length < 8) {
      throw new Error("Admin password must be at least 8 characters long.");
    }

    const passwordHash = await bcrypt.hash(plainPassword, 10);
    const [inserted] = await db
      .insert(usersTable)
      .values({
        name,
        phone,
        email,
        password: passwordHash,
        role: "TEACHER",
      })
      .returning({ id: usersTable.id, name: usersTable.name, phone: usersTable.phone });

    console.log(`✓ Created Admin account in PostgreSQL (ID ${inserted.id}, Phone ${inserted.phone}).`);
  } catch (err: any) {
    console.error("✗ Admin seed failed:", err?.message || err);
    process.exitCode = 1;
  } finally {
    rl.close();
    await pool.end();
  }
}

seedAdmin();
