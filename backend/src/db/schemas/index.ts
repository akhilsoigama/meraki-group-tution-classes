import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  numeric,
  date,
  integer,
  boolean,
  index,
  jsonb,
} from "drizzle-orm/pg-core";

// ============================================================
// 1. USERS (Teacher & Student Auth)
// ============================================================
export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 15 }).notNull().unique(),
  email: varchar("email", { length: 150 }),
  photoUrl: text("photo_url"),
  password: text("password").notNull(),
  role: varchar("role", { length: 10 }).notNull(), // 'TEACHER' | 'STUDENT'
  activeSessionId: varchar("active_session_id", { length: 64 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type UserRow = typeof usersTable.$inferSelect;
export type NewUserRow = typeof usersTable.$inferInsert;

// ============================================================
// 2. STUDENTS (Profile Information - B-Tree Indexed)
// ============================================================
export const studentsTable = pgTable(
  "students",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    rollNo: varchar("roll_no", { length: 20 }).notNull(),
    batch: varchar("batch", { length: 50 }).notNull(),
    email: varchar("email", { length: 150 }),
    schoolName: varchar("school_name", { length: 150 }),
    dob: date("dob"),
    parentPhone: varchar("parent_phone", { length: 15 }),
    address: text("address"),
    pincode: varchar("pincode", { length: 10 }),
    photoUrl: text("photo_url"),
    previousMarks: varchar("previous_marks", { length: 255 }),
    dateOfAdmission: date("date_of_admission"),
    paymentPlan: varchar("payment_plan", { length: 20 }).default("1_MONTH"),
    totalCourseFee: numeric("total_course_fee", { precision: 10, scale: 2 }).default("10800"),
    feeDueDay: integer("fee_due_day").default(5),
    status: varchar("status", { length: 20 }).default("ACTIVE").notNull(),
    promotionHistory: jsonb("promotion_history").default([]).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("students_user_idx").on(table.userId),
    batchIdx: index("students_batch_idx").on(table.batch),
    statusBatchIdx: index("students_status_batch_idx").on(table.status, table.batch),
  })
);

export type StudentRow = typeof studentsTable.$inferSelect;
export type NewStudentRow = typeof studentsTable.$inferInsert;

// ============================================================
// 3. ATTENDANCE (Composite B-Tree Indexes)
// ============================================================
export const attendanceTable = pgTable(
  "attendance",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => studentsTable.id, { onDelete: "restrict" }),
    date: date("date").notNull(),
    batch: varchar("batch", { length: 50 }),
    slot: varchar("slot", { length: 50 }),
    topicCovered: text("topic_covered"),
    status: varchar("status", { length: 10 }).notNull(), // 'PRESENT' | 'ABSENT' | 'LATE'
    remark: text("remark"),
  },
  (table) => ({
    dateStudentIdx: index("attendance_date_student_idx").on(table.date, table.studentId),
    studentIdx: index("attendance_student_idx").on(table.studentId),
  })
);

export type AttendanceRow = typeof attendanceTable.$inferSelect;
export type NewAttendanceRow = typeof attendanceTable.$inferInsert;

// ============================================================
// 4. FEES (Monthly Fee Tracking - Indexed)
// ============================================================
export const feesTable = pgTable(
  "fees",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => studentsTable.id, { onDelete: "restrict" }),
    month: varchar("month", { length: 20 }).notNull(),
    amountDue: numeric("amount_due", { precision: 10, scale: 2 }).notNull(),
    amountPaid: numeric("amount_paid", { precision: 10, scale: 2 }).default("0").notNull(),
    paymentMode: varchar("payment_mode", { length: 10 }), // 'UPI' | 'CASH'
    transactionId: varchar("transaction_id", { length: 100 }).unique(),
    status: varchar("status", { length: 20 }).default("PENDING").notNull(), // 'PENDING' | 'VERIFICATION' | 'PAID'
    dueDate: date("due_date"),
    paymentDate: date("payment_date"),
    receiptUrl: text("receipt_url"),
    lastReminderSentDate: date("last_reminder_sent_date"),
    reminderCount: integer("reminder_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    studentIdx: index("fees_student_idx").on(table.studentId),
    statusMonthIdx: index("fees_status_month_idx").on(table.status, table.month),
    statusDueIdx: index("fees_status_due_idx").on(table.status, table.dueDate),
  })
);

export type FeeRow = typeof feesTable.$inferSelect;
export type NewFeeRow = typeof feesTable.$inferInsert;

// ============================================================
// 5. EXPENSES (Institute Expenses - Indexed)
// ============================================================
export const expensesTable = pgTable(
  "expenses",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 150 }).notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    category: varchar("category", { length: 80 }),
    paymentMode: varchar("payment_mode", { length: 20 }),
    vendorName: varchar("vendor_name", { length: 150 }),
    expenseDate: date("expense_date").notNull(),
    receiptUrl: text("receipt_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    expenseDateIdx: index("expenses_date_idx").on(table.expenseDate),
  })
);

export type ExpenseRow = typeof expensesTable.$inferSelect;
export type NewExpenseRow = typeof expensesTable.$inferInsert;

// ============================================================
// 6. TESTS (C.T. / G.T. - Composite B-Tree Indexed)
// ============================================================
export const testsTable = pgTable(
  "tests",
  {
    id: serial("id").primaryKey(),
    testName: varchar("test_name", { length: 100 }).notNull(),
    testType: varchar("test_type", { length: 5 }).notNull(), // 'CT' | 'GT'
    subject: varchar("subject", { length: 80 }).notNull(),
    batch: varchar("batch", { length: 50 }).notNull(),
    totalMarks: numeric("total_marks", { precision: 5, scale: 2 }).notNull(),
    testDate: date("test_date").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    batchTypeDateIdx: index("tests_batch_type_date_idx").on(table.batch, table.testType, table.testDate),
  })
);

export type TestRow = typeof testsTable.$inferSelect;

// ============================================================
// 7. TEST MARKS (Student scores + remarks ± - Composite Indexed)
// ============================================================
export const testMarksTable = pgTable(
  "test_marks",
  {
    id: serial("id").primaryKey(),
    testId: integer("test_id")
      .notNull()
      .references(() => testsTable.id, { onDelete: "restrict" }),
    studentId: integer("student_id")
      .notNull()
      .references(() => studentsTable.id, { onDelete: "restrict" }),
    marksObtained: numeric("marks_obtained", { precision: 5, scale: 2 }).notNull(),
    remark: varchar("remark", { length: 5 }), // '+', '-', 'OK'
    notes: text("notes"),
  },
  (table) => ({
    testStudentIdx: index("test_marks_test_student_idx").on(table.testId, table.studentId),
    studentIdx: index("test_marks_student_idx").on(table.studentId),
  })
);

export type TestMarksRow = typeof testMarksTable.$inferSelect;

// ============================================================
// 8. STUDY MATERIALS (Worksheets & Solutions)
// ============================================================
export const materialsTable = pgTable("materials", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 150 }).notNull(),
  subject: varchar("subject", { length: 80 }).notNull(),
  batch: varchar("batch", { length: 50 }),
  fileUrl: text("file_url").notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'WORKSHEET' | 'SOLUTION' | 'NOTES' | 'DOUBT'
  hasUnsolvedQues: boolean("has_unsolved_ques").default(false).notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export type MaterialRow = typeof materialsTable.$inferSelect;

// ============================================================
// 9. INQUIRIES (New Admission Leads)
// ============================================================
export const inquiriesTable = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  studentName: varchar("student_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 15 }).notNull(),
  class: varchar("class", { length: 50 }),
  status: varchar("status", { length: 20 }).default("NEW").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type InquiryRow = typeof inquiriesTable.$inferSelect;

// ============================================================
// 10. ANNOUNCEMENTS (Holidays & Celebrations)
// ============================================================
export const announcementsTable = pgTable(
  "announcements",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 150 }).notNull(),
    message: text("message"),
    type: varchar("type", { length: 20 }).notNull(), // 'HOLIDAY' | 'CELEBRATION' | 'GENERAL'
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    typeIdx: index("announcements_type_idx").on(table.type),
  })
);

export type AnnouncementRow = typeof announcementsTable.$inferSelect;

// ============================================================
// 11. WORKSHEETS (Chapter-wise Practice Sheets & PDFs)
// ============================================================
export const worksheetsTable = pgTable(
  "worksheets",
  {
    id: serial("id").primaryKey(),
    className: varchar("class_name", { length: 20 }).notNull(),
    chapter: varchar("chapter", { length: 150 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    fileUrl: text("file_url"),
    fileSize: varchar("file_size", { length: 50 }),
    solutionUrl: text("solution_url"),
    solutionSize: varchar("solution_size", { length: 50 }),
    hasSolution: boolean("has_solution").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    classCreatedIdx: index("worksheets_class_created_idx").on(table.className, table.createdAt),
  })
);

export type WorksheetRow = typeof worksheetsTable.$inferSelect;

// ============================================================
// 12. MARKSHEETS (Official Student Marksheet Photos & Documents)
// ============================================================
export const marksheetsTable = pgTable(
  "marksheets",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => studentsTable.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 150 }).notNull(),
    examName: varchar("exam_name", { length: 100 }),
    standard: varchar("standard", { length: 20 }).notNull(),
    academicYear: varchar("academic_year", { length: 20 }),
    fileUrl: text("file_url").notNull(),
    fileType: varchar("file_type", { length: 50 }).default("image/jpeg"),
    percentage: varchar("percentage", { length: 20 }),
    totalMarks: varchar("total_marks", { length: 50 }),
    status: varchar("status", { length: 20 }).default("VERIFIED").notNull(),
    remarks: text("remarks"),
    uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  },
  (table) => ({
    studentIdx: index("marksheets_student_idx").on(table.studentId),
    standardIdx: index("marksheets_standard_idx").on(table.standard),
  })
);

export type MarksheetRow = typeof marksheetsTable.$inferSelect;

// ============================================================
// 13. REVISION NOTES (Formula sheets, mindmaps, summaries)
// ============================================================
export const revisionNotesTable = pgTable(
  "revision_notes",
  {
    id: serial("id").primaryKey(),
    subject: varchar("subject", { length: 80 }).notNull(),
    className: varchar("class_name", { length: 20 }).notNull(),
    title: varchar("title", { length: 150 }).notNull(),
    type: varchar("type", { length: 50 }).notNull(), // 'FORMULA_SHEET' | 'MIND_MAP' | 'SUMMARY'
    pages: integer("pages").default(1).notNull(),
    fileUrl: text("file_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    subjectClassIdx: index("revision_notes_subject_class_idx").on(table.subject, table.className),
  })
);

export type RevisionNoteRow = typeof revisionNotesTable.$inferSelect;
export type NewRevisionNoteRow = typeof revisionNotesTable.$inferInsert;

// ============================================================
// 14. TEST PAPERS (Mock exam question papers & archives)
// ============================================================
export const testPapersTable = pgTable(
  "test_papers",
  {
    id: serial("id").primaryKey(),
    testTitle: varchar("test_title", { length: 150 }).notNull(),
    testType: varchar("test_type", { length: 10 }).notNull(), // 'CT' | 'GT'
    className: varchar("class_name", { length: 20 }).notNull(),
    subject: varchar("subject", { length: 80 }).notNull(),
    totalMarks: numeric("total_marks", { precision: 5, scale: 2 }).notNull(),
    durationMinutes: integer("duration_minutes").default(60).notNull(),
    scheduledDate: date("scheduled_date").notNull(),
    status: varchar("status", { length: 20 }).default("UPCOMING").notNull(), // 'UPCOMING' | 'ONGOING' | 'COMPLETED'
    fileUrl: text("file_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    classSubjectIdx: index("test_papers_class_subject_idx").on(table.className, table.subject),
  })
);

export type TestPaperRow = typeof testPapersTable.$inferSelect;
export type NewTestPaperRow = typeof testPapersTable.$inferInsert;

// ============================================================
// 15. STUDENT QUERIES (Doubts & Teacher Resolutions)
// ============================================================
export const studentQueriesTable = pgTable(
  "student_queries",
  {
    id: serial("id").primaryKey(),
    studentName: varchar("student_name", { length: 100 }).notNull(),
    rollNo: varchar("roll_no", { length: 20 }).default("N/A"),
    className: varchar("class_name", { length: 20 }).default("10th"),
    subject: varchar("subject", { length: 80 }).notNull(),
    question: text("question").notNull(),
    status: varchar("status", { length: 20 }).default("PENDING").notNull(), // 'PENDING' | 'RESOLVED'
    reply: text("reply"),
    replyAttachmentUrl: text("reply_attachment_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index("student_queries_status_idx").on(table.status),
  })
);

export type StudentQueryRow = typeof studentQueriesTable.$inferSelect;
export type NewStudentQueryRow = typeof studentQueriesTable.$inferInsert;

// ============================================================
// 16. TIMETABLES (Live Weekly Master Timetable Schedule)
// ============================================================
export const timetableTable = pgTable("timetables", {
  id: serial("id").primaryKey(),
  schedule: jsonb("schedule").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type TimetableRow = typeof timetableTable.$inferSelect;
export type NewTimetableRow = typeof timetableTable.$inferInsert;
