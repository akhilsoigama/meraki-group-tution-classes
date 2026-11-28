import { pgTable, serial, varchar, text, date, integer, index } from "drizzle-orm/pg-core";
import { studentsTable } from "./students.schema.js";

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
