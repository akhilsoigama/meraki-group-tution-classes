import "dotenv/config";
import bcrypt from "bcrypt";
import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
  max: 20,                   // Max concurrent DB connections
  idleTimeoutMillis: 60000,  // Keep idle connections alive for 60 seconds to avoid reconnect churn
  connectionTimeoutMillis: 10000, // Allow 10s for DNS resolution and Neon cold-start handshake
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
});

export const db = drizzle(pool);
export { pool };

let initColumnsPromise: Promise<void> | null = null;

// Non-destructive safe auto-migration for newly added columns
export async function initDbColumns() {
  if (initColumnsPromise) return initColumnsPromise;
  initColumnsPromise = (async () => {
    try {
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_url TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(150);
      ALTER TABLE users ADD COLUMN IF NOT EXISTS active_session_id VARCHAR(64);
      ALTER TABLE students DROP CONSTRAINT IF EXISTS students_roll_no_unique;
      ALTER TABLE students DROP CONSTRAINT IF EXISTS students_roll_no_key;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS dob DATE;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS payment_plan VARCHAR(20) DEFAULT '1_MONTH';
      ALTER TABLE students ADD COLUMN IF NOT EXISTS total_course_fee NUMERIC(10, 2) DEFAULT '10800';
      ALTER TABLE students ADD COLUMN IF NOT EXISTS fee_due_day INTEGER DEFAULT 5;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'ACTIVE';
      ALTER TABLE students ADD COLUMN IF NOT EXISTS email VARCHAR(150);
      ALTER TABLE students ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
      ALTER TABLE students ADD COLUMN IF NOT EXISTS photo_url TEXT;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS previous_marks VARCHAR(255);
      ALTER TABLE students ALTER COLUMN previous_marks TYPE VARCHAR(255);
      ALTER TABLE students ADD COLUMN IF NOT EXISTS date_of_admission DATE;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS promotion_history JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE attendance ADD COLUMN IF NOT EXISTS slot VARCHAR(50);
      ALTER TABLE attendance ADD COLUMN IF NOT EXISTS topic_covered TEXT;
      ALTER TABLE expenses ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(20);
      ALTER TABLE expenses ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(150);
      ALTER TABLE attendance ADD COLUMN IF NOT EXISTS batch VARCHAR(50);
      ALTER TABLE fees ADD COLUMN IF NOT EXISTS due_date DATE;
      ALTER TABLE fees ADD COLUMN IF NOT EXISTS last_reminder_sent_date DATE;
      ALTER TABLE fees ADD COLUMN IF NOT EXISTS reminder_count INTEGER NOT NULL DEFAULT 0;
      UPDATE attendance SET batch = '10th - Batch A' WHERE batch IS NULL;
      CREATE TABLE IF NOT EXISTS marksheets (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        title VARCHAR(150) NOT NULL,
        exam_name VARCHAR(100),
        standard VARCHAR(20) NOT NULL,
        academic_year VARCHAR(20),
        file_url TEXT NOT NULL,
        file_type VARCHAR(50) DEFAULT 'image/jpeg',
        percentage VARCHAR(20),
        total_marks VARCHAR(50),
        status VARCHAR(20) DEFAULT 'VERIFIED' NOT NULL,
        remarks TEXT,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      CREATE INDEX IF NOT EXISTS marksheets_student_idx ON marksheets(student_id);
      CREATE INDEX IF NOT EXISTS marksheets_standard_idx ON marksheets(standard);

      CREATE TABLE IF NOT EXISTS revision_notes (
        id SERIAL PRIMARY KEY,
        subject VARCHAR(80) NOT NULL,
        class_name VARCHAR(20) NOT NULL,
        title VARCHAR(150) NOT NULL,
        type VARCHAR(50) NOT NULL,
        pages INTEGER DEFAULT 1 NOT NULL,
        file_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      CREATE INDEX IF NOT EXISTS revision_notes_subject_class_idx ON revision_notes(subject, class_name);

      CREATE TABLE IF NOT EXISTS test_papers (
        id SERIAL PRIMARY KEY,
        test_title VARCHAR(150) NOT NULL,
        test_type VARCHAR(10) NOT NULL,
        class_name VARCHAR(20) NOT NULL,
        subject VARCHAR(80) NOT NULL,
        total_marks NUMERIC(5, 2) NOT NULL,
        duration_minutes INTEGER DEFAULT 60 NOT NULL,
        scheduled_date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'UPCOMING' NOT NULL,
        file_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      CREATE INDEX IF NOT EXISTS test_papers_class_subject_idx ON test_papers(class_name, subject);

      CREATE TABLE IF NOT EXISTS student_queries (
        id SERIAL PRIMARY KEY,
        student_name VARCHAR(100) NOT NULL,
        roll_no VARCHAR(20) DEFAULT 'N/A',
        class_name VARCHAR(20) DEFAULT '10th',
        subject VARCHAR(80) NOT NULL,
        question TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'PENDING' NOT NULL,
        reply TEXT,
        reply_attachment_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      ALTER TABLE student_queries ADD COLUMN IF NOT EXISTS reply_attachment_url TEXT;
      CREATE INDEX IF NOT EXISTS student_queries_status_idx ON student_queries(status);

      CREATE TABLE IF NOT EXISTS timetables (
        id SERIAL PRIMARY KEY,
        schedule JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );

      CREATE TABLE IF NOT EXISTS worksheets (
        id SERIAL PRIMARY KEY,
        class_name VARCHAR(20) NOT NULL,
        chapter VARCHAR(150) NOT NULL,
        title VARCHAR(255) NOT NULL,
        file_url TEXT,
        file_size VARCHAR(50),
        solution_url TEXT,
        solution_size VARCHAR(50),
        has_solution BOOLEAN DEFAULT TRUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );

      CREATE INDEX IF NOT EXISTS students_status_batch_idx ON students(status, batch);
      CREATE INDEX IF NOT EXISTS fees_status_due_idx ON fees(status, due_date);
      CREATE INDEX IF NOT EXISTS worksheets_class_created_idx ON worksheets(class_name, created_at);
      CREATE INDEX IF NOT EXISTS announcements_type_idx ON announcements(type);
    `);
    } catch (err: any) {
      console.error("[DB] initDbColumns warning:", err?.message || "Unknown DB init error");
    }

    try {
      await ensureAdminFromEnv();
    } catch (err: any) {
      console.error("[DB] ensureAdminFromEnv warning:", err?.message || "Unknown admin seed error");
    }
  })();
  return initColumnsPromise;
}

async function ensureAdminFromEnv() {
  const phone = (process.env.ADMIN_SEED_PHONE || "").trim();
  const plainPassword = (process.env.ADMIN_SEED_PASSWORD || "").trim();
  if (!/^[0-9]{10}$/.test(phone) || plainPassword.length < 6) {
    return;
  }

  const name = (process.env.ADMIN_SEED_NAME || "Institute Admin").trim();
  const email = (process.env.ADMIN_SEED_EMAIL || "").trim() || null;

  const existing = await pool.query(
    "SELECT id, name, phone, email, password FROM users WHERE role IN ('TEACHER', 'ADMIN') ORDER BY id ASC LIMIT 1"
  );

  if (existing.rows && existing.rows.length > 0) {
    const adminRow = existing.rows[0];
    const passwordMatches = adminRow.password
      ? await bcrypt.compare(plainPassword, adminRow.password)
      : false;
    const isInSync =
      adminRow.phone === phone &&
      adminRow.name === name &&
      (adminRow.email || null) === email &&
      passwordMatches;

    if (isInSync) return;

    const nextHash = passwordMatches
      ? adminRow.password
      : await bcrypt.hash(plainPassword, 10);

    await pool.query(
      `UPDATE users
       SET name = $1, phone = $2, email = $3, password = $4
       WHERE id = $5`,
      [name, phone, email, nextHash, adminRow.id]
    );
    return;
  }

  const passwordHash = await bcrypt.hash(plainPassword, 10);

  await pool.query(
    `INSERT INTO users (name, phone, email, password, role)
     VALUES ($1, $2, $3, $4, 'TEACHER')
     ON CONFLICT (phone) DO NOTHING`,
    [name, phone, email, passwordHash]
  );
}

initDbColumns();

