import { pgTable, serial, varchar, text, timestamp, numeric, date, integer, index } from "drizzle-orm/pg-core";
import { usersTable } from "./users.schema.js";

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
    rollNo: varchar("roll_no", { length: 20 }).notNull().unique(),
    batch: varchar("batch", { length: 50 }).notNull(),
    schoolName: varchar("school_name", { length: 150 }),
    dob: date("dob"),
    parentPhone: varchar("parent_phone", { length: 15 }),
    address: text("address"),
    pincode: varchar("pincode", { length: 10 }),
    photoUrl: text("photo_url"),
    previousMarks: varchar("previous_marks", { length: 20 }),
    dateOfAdmission: date("date_of_admission"),
    paymentPlan: varchar("payment_plan", { length: 20 }).default("1_MONTH"),
    totalCourseFee: numeric("total_course_fee", { precision: 10, scale: 2 }).default("10800"),
    feeDueDay: integer("fee_due_day").default(5),
    status: varchar("status", { length: 20 }).default("ACTIVE").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("students_user_idx").on(table.userId),
    batchIdx: index("students_batch_idx").on(table.batch),
  })
);

export type StudentRow = typeof studentsTable.$inferSelect;
export type NewStudentRow = typeof studentsTable.$inferInsert;
