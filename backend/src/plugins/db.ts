import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
  max: 20,                   // Max concurrent DB connections (default was 10)
  idleTimeoutMillis: 30000,  // Close idle connections after 30 seconds
  connectionTimeoutMillis: 5000, // Timeout if no connection available in 5s
});

export const db = drizzle(pool);
export { pool };

// Non-destructive safe auto-migration for newly added columns
export async function initDbColumns() {
  try {
    await pool.query(`
      ALTER TABLE students ADD COLUMN IF NOT EXISTS dob DATE;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS payment_plan VARCHAR(20) DEFAULT '1_MONTH';
      ALTER TABLE students ADD COLUMN IF NOT EXISTS total_course_fee NUMERIC(10, 2) DEFAULT '10800';
      ALTER TABLE students ADD COLUMN IF NOT EXISTS fee_due_day INTEGER DEFAULT 5;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'ACTIVE';
      ALTER TABLE students ADD COLUMN IF NOT EXISTS email VARCHAR(150);
      ALTER TABLE students ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
      ALTER TABLE students ADD COLUMN IF NOT EXISTS photo_url TEXT;
      ALTER TABLE students ADD COLUMN IF NOT EXISTS previous_marks VARCHAR(20);
      ALTER TABLE students ADD COLUMN IF NOT EXISTS date_of_admission DATE;
      ALTER TABLE attendance ADD COLUMN IF NOT EXISTS slot VARCHAR(50);
      ALTER TABLE attendance ADD COLUMN IF NOT EXISTS topic_covered TEXT;
      ALTER TABLE expenses ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(20);
      ALTER TABLE expenses ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(150);
      ALTER TABLE attendance ADD COLUMN IF NOT EXISTS batch VARCHAR(50);
      ALTER TABLE fees ADD COLUMN IF NOT EXISTS due_date DATE;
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
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      CREATE INDEX IF NOT EXISTS student_queries_status_idx ON student_queries(status);

      CREATE TABLE IF NOT EXISTS timetables (
        id SERIAL PRIMARY KEY,
        schedule JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);
  } catch {
    // Handled safely
  }
}
initDbColumns();

