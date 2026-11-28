import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { usersTable, studentsTable } from "../../db/schemas/index.js";
import { appLogger } from "../../core/logger.js";
import { AuthUserModel, Role } from "./auth.model.js";

interface InternalUser {
  id: number;
  name: string;
  phone: string;
  passwordHash: string;
  role: Role;
  className?: "9th" | "10th" | "11th" | "12th";
  batch?: string;
  rollNo?: string;
}

const DEMO_USERS: InternalUser[] = [
  {
    id: 1,
    name: "Master Admin",
    phone: "9999999999",
    passwordHash: bcrypt.hashSync("Teacher@123", 10),
    role: "ADMIN",
  },
  {
    id: 2,
    name: "Rahul Sharma (Class 9th)",
    phone: "8888888888",
    passwordHash: bcrypt.hashSync("Student@123", 10),
    role: "STUDENT",
    className: "9th",
    batch: "Batch A",
    rollNo: "901",
  },
  {
    id: 3,
    name: "Aman Sharma (Class 10th)",
    phone: "7777777777",
    passwordHash: bcrypt.hashSync("Student@123", 10),
    role: "STUDENT",
    className: "10th",
    batch: "Batch A",
    rollNo: "101",
  },
  {
    id: 4,
    name: "Sneha Patel (Class 12th)",
    phone: "6666666666",
    passwordHash: bcrypt.hashSync("Student@123", 10),
    role: "STUDENT",
    className: "12th",
    batch: "Batch B",
    rollNo: "201",
  },
];

export class AuthService {
  async authenticateUser(phone: string, plainPass: string): Promise<AuthUserModel | null> {
    try {
      // 1. Query live PostgreSQL database
      const rows = await db
        .select({
          id: usersTable.id,
          name: usersTable.name,
          phone: usersTable.phone,
          password: usersTable.password,
          role: usersTable.role,
          studentId: studentsTable.id,
          rollNo: studentsTable.rollNo,
          batch: studentsTable.batch,
        })
        .from(usersTable)
        .leftJoin(studentsTable, eq(usersTable.id, studentsTable.userId))
        .where(eq(usersTable.phone, phone))
        .limit(1);

      if (rows && rows.length > 0) {
        const userRow = rows[0];
        const match = await bcrypt.compare(plainPass, userRow.password);
        if (match) {
          appLogger.info(`Authenticated DB user ${userRow.name} (${userRow.phone})`);
          
          let resolvedClass: "9th" | "10th" | "11th" | "12th" | undefined = undefined;
          if (userRow.batch) {
            const matchStd = userRow.batch.match(/(9th|10th|11th|12th)/i);
            if (matchStd) {
              const raw = matchStd[1].toLowerCase();
              if (raw.startsWith("9")) resolvedClass = "9th";
              else if (raw.startsWith("10")) resolvedClass = "10th";
              else if (raw.startsWith("11")) resolvedClass = "11th";
              else if (raw.startsWith("12")) resolvedClass = "12th";
            }
          }

          return {
            id: userRow.id,
            name: userRow.name,
            phone: userRow.phone,
            role: userRow.role as Role,
            className: resolvedClass,
            batch: userRow.batch || undefined,
            rollNo: userRow.rollNo || undefined,
          };
        }
      }
    } catch (err) {
      appLogger.warn("Postgres connection fallback to demo store in AuthService", err);
    }

    // 2. Fallback to Demo Users (Development Only Guard)
    if (process.env.NODE_ENV !== "production") {
      const demo = DEMO_USERS.find((u) => u.phone === phone);
      if (demo && (await bcrypt.compare(plainPass, demo.passwordHash))) {
        appLogger.info(`Authenticated demo user ${demo.name} (Dev Mode)`);
        return {
          id: demo.id,
          name: demo.name,
          phone: demo.phone,
          role: demo.role,
          className: demo.className,
          batch: demo.batch,
          rollNo: demo.rollNo,
        };
      }
    }

    return null;
  }
}

export const authService = new AuthService();
