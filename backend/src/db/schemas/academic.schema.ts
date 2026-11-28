import { pgTable, serial, varchar, text, timestamp, numeric, date, integer, boolean, index } from "drizzle-orm/pg-core";
import { studentsTable } from "./students.schema.js";

// ============================================================
// 4. TESTS (C.T. / G.T. - Composite B-Tree Indexed)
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

// ============================================================
// 5. TEST MARKS (Student scores + remarks ± - Composite Indexed)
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

// ============================================================
// 10. ANNOUNCEMENTS (Holidays & Celebrations)
// ============================================================
export const announcementsTable = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 150 }).notNull(),
  message: text("message"),
  type: varchar("type", { length: 20 }).notNull(), // 'HOLIDAY' | 'CELEBRATION' | 'GENERAL'
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// 11. WORKSHEETS (Chapter-wise Practice Sheets & PDFs)
// ============================================================
export const worksheetsTable = pgTable("worksheets", {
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
});

export type TestRow = typeof testsTable.$inferSelect;
export type TestMarksRow = typeof testMarksTable.$inferSelect;
export type MaterialRow = typeof materialsTable.$inferSelect;
export type WorksheetRow = typeof worksheetsTable.$inferSelect;
export type AnnouncementRow = typeof announcementsTable.$inferSelect;
export type InquiryRow = typeof inquiriesTable.$inferSelect;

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
