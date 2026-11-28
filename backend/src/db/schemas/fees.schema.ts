import { pgTable, serial, varchar, text, timestamp, numeric, date, integer, index } from "drizzle-orm/pg-core";
import { studentsTable } from "./students.schema.js";

// ============================================================
// 6. FEES (Monthly Fee Tracking - Indexed)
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
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    studentIdx: index("fees_student_idx").on(table.studentId),
    statusMonthIdx: index("fees_status_month_idx").on(table.status, table.month),
  })
);

// ============================================================
// 7. EXPENSES (Institute Expenses - Indexed)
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

export type FeeRow = typeof feesTable.$inferSelect;
export type NewFeeRow = typeof feesTable.$inferInsert;
export type ExpenseRow = typeof expensesTable.$inferSelect;
export type NewExpenseRow = typeof expensesTable.$inferInsert;
