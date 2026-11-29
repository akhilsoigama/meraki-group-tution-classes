import { pgTable, serial, varchar, text, timestamp } from "drizzle-orm/pg-core";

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
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type UserRow = typeof usersTable.$inferSelect;
export type NewUserRow = typeof usersTable.$inferInsert;
