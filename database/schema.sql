-- ============================================================
-- COACHING INSTITUTE MANAGEMENT SYSTEM - PostgreSQL Schema
-- ============================================================

-- ============================================================
-- 1. USERS (Teacher & Student Login)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(15)  NOT NULL UNIQUE,
  password    TEXT         NOT NULL,                        -- bcrypt hashed
  role        VARCHAR(10)  NOT NULL CHECK (role IN ('TEACHER', 'STUDENT')),
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. STUDENTS (Profile Information)
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id           SERIAL PRIMARY KEY,
  user_id      INT          NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  roll_no      VARCHAR(20)  NOT NULL UNIQUE,
  batch        VARCHAR(50)  NOT NULL,                       -- e.g. "10th", "12th Science"
  school_name  VARCHAR(150),
  dob          DATE,                                        -- Used as default password seed
  parent_phone VARCHAR(15),
  address      TEXT,
  created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. ATTENDANCE
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance (
  id          SERIAL PRIMARY KEY,
  student_id  INT          NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  date        DATE         NOT NULL,
  status      VARCHAR(10)  NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LATE')),
  remark      TEXT,
  UNIQUE(student_id, date)                                  -- 1 entry per student per day
);

-- ============================================================
-- 4. TESTS (C.T. / G.T. Metadata)
-- ============================================================
CREATE TABLE IF NOT EXISTS tests (
  id          SERIAL PRIMARY KEY,
  test_name   VARCHAR(100) NOT NULL,
  test_type   VARCHAR(5)   NOT NULL CHECK (test_type IN ('CT', 'GT')),
  subject     VARCHAR(80)  NOT NULL,
  batch       VARCHAR(50)  NOT NULL,
  total_marks NUMERIC(5,2) NOT NULL,
  test_date   DATE         NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 5. TEST MARKS (Per Student Marks + Remarks)
-- ============================================================
CREATE TABLE IF NOT EXISTS test_marks (
  id             SERIAL PRIMARY KEY,
  test_id        INT          NOT NULL REFERENCES tests(id) ON DELETE RESTRICT,
  student_id     INT          NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  marks_obtained NUMERIC(5,2) NOT NULL,
  remark         VARCHAR(5)   CHECK (remark IN ('+', '-', 'OK')),   -- ±
  notes          TEXT,
  UNIQUE(test_id, student_id)
);

-- ============================================================
-- 6. SCHOOL RESULTS (External Exam Results)
-- ============================================================
CREATE TABLE IF NOT EXISTS school_results (
  id           SERIAL PRIMARY KEY,
  student_id   INT          NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  exam_name    VARCHAR(100) NOT NULL,
  subject      VARCHAR(80)  NOT NULL,
  marks        NUMERIC(5,2) NOT NULL,
  total_marks  NUMERIC(5,2) NOT NULL,
  result_date  DATE         NOT NULL
);

-- ============================================================
-- 7. FEES (Monthly Fee Tracking)
-- ============================================================
CREATE TABLE IF NOT EXISTS fees (
  id              SERIAL PRIMARY KEY,
  student_id      INT             NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  month           VARCHAR(20)     NOT NULL,                 -- e.g. "November 2026"
  amount_due      NUMERIC(10,2)   NOT NULL,
  amount_paid     NUMERIC(10,2)   NOT NULL DEFAULT 0,
  payment_mode    VARCHAR(10)     CHECK (payment_mode IN ('UPI', 'CASH')),
  transaction_id  VARCHAR(100)    UNIQUE,                   -- Prevents duplicate UTR fraud
  status          VARCHAR(20)     NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFICATION', 'PAID')),
  payment_date    DATE,
  receipt_url     TEXT,                                     -- Generated PDF receipt path
  created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. EXPENSES (Institute Daily Expenses)
-- ============================================================
CREATE TABLE IF NOT EXISTS expenses (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(150)    NOT NULL,
  amount        NUMERIC(10,2)   NOT NULL,
  category      VARCHAR(80),                                -- e.g. Rent, Electricity, Printing
  expense_date  DATE            NOT NULL,
  receipt_url   TEXT,
  created_at    TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 9. STUDY MATERIALS (Worksheets, Notes, Solutions)
-- ============================================================
CREATE TABLE IF NOT EXISTS materials (
  id                SERIAL PRIMARY KEY,
  title             VARCHAR(150)  NOT NULL,
  subject           VARCHAR(80)   NOT NULL,
  batch             VARCHAR(50),
  file_url          TEXT          NOT NULL,                 -- Path to uploaded PDF
  type              VARCHAR(20)   NOT NULL CHECK (type IN ('WORKSHEET', 'SOLUTION', 'NOTES', 'DOUBT')),
  has_unsolved_ques BOOLEAN       NOT NULL DEFAULT FALSE,
  uploaded_at       TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 10. INQUIRIES (New Admission Leads)
-- ============================================================
CREATE TABLE IF NOT EXISTS inquiries (
  id           SERIAL PRIMARY KEY,
  student_name VARCHAR(100)  NOT NULL,
  phone        VARCHAR(15)   NOT NULL,
  class        VARCHAR(50),
  status       VARCHAR(20)   NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'ADMITTED', 'CLOSED')),
  notes        TEXT,
  created_at   TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 11. TEACHER NOTES TO PARENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS teacher_notes (
  id          SERIAL PRIMARY KEY,
  student_id  INT       NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  note_text   TEXT      NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 12. ANNOUNCEMENTS (Holidays, Events, Photos)
-- ============================================================
CREATE TABLE IF NOT EXISTS announcements (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  message     TEXT,
  type        VARCHAR(20)  NOT NULL CHECK (type IN ('HOLIDAY', 'CELEBRATION', 'GENERAL')),
  image_url   TEXT,
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PERFORMANCE INDEXES (Zero CPU Bloat & Fast Search)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_phone             ON users(phone);
CREATE INDEX IF NOT EXISTS idx_students_user_id        ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_batch          ON students(batch);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_test_marks_student_id   ON test_marks(student_id);
CREATE INDEX IF NOT EXISTS idx_test_marks_test_id      ON test_marks(test_id);
CREATE INDEX IF NOT EXISTS idx_fees_student_id         ON fees(student_id);
CREATE INDEX IF NOT EXISTS idx_fees_status             ON fees(status);
CREATE INDEX IF NOT EXISTS idx_materials_batch_type    ON materials(batch, type);
CREATE INDEX IF NOT EXISTS idx_teacher_notes_student   ON teacher_notes(student_id);
CREATE INDEX IF NOT EXISTS idx_announcements_created   ON announcements(created_at DESC);