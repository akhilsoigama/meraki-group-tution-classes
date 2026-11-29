import bcrypt from "bcrypt";
import { eq, or } from "drizzle-orm";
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
    id: 990001,
    name: "Master Admin",
    phone: "9999999999",
    passwordHash: bcrypt.hashSync("Teacher@123", 10),
    role: "ADMIN",
  },
  {
    id: 990002,
    name: "Rahul Sharma (Class 9th)",
    phone: "8888888888",
    passwordHash: bcrypt.hashSync("Student@123", 10),
    role: "STUDENT",
    className: "9th",
    batch: "Batch A",
    rollNo: "901",
  },
  {
    id: 990003,
    name: "Aman Sharma (Class 10th)",
    phone: "7777777777",
    passwordHash: bcrypt.hashSync("Student@123", 10),
    role: "STUDENT",
    className: "10th",
    batch: "Batch A",
    rollNo: "101",
  },
  {
    id: 990004,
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
          userEmail: usersTable.email,
          userPhotoUrl: usersTable.photoUrl,
          password: usersTable.password,
          role: usersTable.role,
          studentId: studentsTable.id,
          studentStatus: studentsTable.status,
          rollNo: studentsTable.rollNo,
          batch: studentsTable.batch,
          studentEmail: studentsTable.email,
          studentPhotoUrl: studentsTable.photoUrl,
          parentPhone: studentsTable.parentPhone,
          dob: studentsTable.dob,
          address: studentsTable.address,
        })
        .from(usersTable)
        .leftJoin(studentsTable, eq(usersTable.id, studentsTable.userId))
        .where(eq(usersTable.phone, phone))
        .limit(1);

      if (rows && rows.length > 0) {
        const userRow = rows[0];
        const match = await bcrypt.compare(plainPass, userRow.password);
        if (match) {
          // STRICT RULE: If a student account is marked INACTIVE, reject login immediately
          if (
            userRow.role === "STUDENT" &&
            userRow.studentStatus &&
            userRow.studentStatus.toUpperCase() === "INACTIVE"
          ) {
            appLogger.warn(`Blocked inactive student login attempt: ${userRow.name} (${userRow.phone})`);
            const inactiveErr = new Error(
              "Aapka student account deactivated / inactive hai. Kripya coaching administration se sampark karein."
            );
            (inactiveErr as any).code = "ACCOUNT_INACTIVE";
            throw inactiveErr;
          }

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

          const photoUrl = userRow.studentPhotoUrl || userRow.userPhotoUrl || undefined;
          const email = userRow.studentEmail || userRow.userEmail || undefined;

          const role = (userRow.role === "TEACHER" ? "ADMIN" : userRow.role) as Role;

          return {
            id: userRow.id,
            name: userRow.name,
            phone: userRow.phone,
            email,
            photoUrl,
            role,
            className: resolvedClass,
            batch: userRow.batch || undefined,
            rollNo: userRow.rollNo || undefined,
            parentPhone: userRow.parentPhone || undefined,
            dob: userRow.dob ? String(userRow.dob) : undefined,
            address: userRow.address || undefined,
          };
        }
      }
    } catch (err: any) {
      if (err?.code === "ACCOUNT_INACTIVE") {
        throw err;
      }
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

  async getProfile(userId: number, callerRole?: string) {
    let effectiveUserId = userId;

    if (callerRole === "ADMIN" || callerRole === "TEACHER") {
      const adminRows = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(or(eq(usersTable.phone, "9999999999"), eq(usersTable.role, "TEACHER")))
        .limit(1);
      if (adminRows.length > 0) {
        effectiveUserId = adminRows[0].id;
      } else {
        effectiveUserId = 990001;
      }
    }

    if (effectiveUserId >= 990000) {
      const demo = DEMO_USERS.find((u) => u.id === effectiveUserId);
      if (demo) {
        return {
          id: demo.id,
          name: demo.name,
          phone: demo.phone,
          email: demo.role === "ADMIN" ? "admin@merakituitions.com" : null,
          photoUrl: null,
          role: demo.role,
          className: demo.className || null,
          batch: demo.batch || null,
          rollNo: demo.rollNo || null,
          schoolName: null,
          parentPhone: null,
          dob: null,
          address: null,
          paymentPlan: null,
          feeDueDay: null,
          dateOfAdmission: null,
        };
      }
    }

    const rows = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        phone: usersTable.phone,
        email: usersTable.email,
        userPhotoUrl: usersTable.photoUrl,
        role: usersTable.role,
        studentId: studentsTable.id,
        studentStatus: studentsTable.status,
        rollNo: studentsTable.rollNo,
        batch: studentsTable.batch,
        studentPhotoUrl: studentsTable.photoUrl,
        studentEmail: studentsTable.email,
        parentPhone: studentsTable.parentPhone,
        schoolName: studentsTable.schoolName,
        dob: studentsTable.dob,
        address: studentsTable.address,
        paymentPlan: studentsTable.paymentPlan,
        feeDueDay: studentsTable.feeDueDay,
        dateOfAdmission: studentsTable.dateOfAdmission,
      })
      .from(usersTable)
      .leftJoin(studentsTable, eq(usersTable.id, studentsTable.userId))
      .where(eq(usersTable.id, effectiveUserId))
      .limit(1);

    if (!rows || rows.length === 0) return null;
    const r = rows[0];

    // If caller is student, verify active status
    if (r.role === "STUDENT" && r.studentStatus && r.studentStatus.toUpperCase() === "INACTIVE") {
      const inactiveErr = new Error("Aapka student account deactivated / inactive hai. Kripya coaching institute se sampark karein.");
      (inactiveErr as any).code = "ACCOUNT_INACTIVE";
      throw inactiveErr;
    }

    let resolvedClass: "9th" | "10th" | "11th" | "12th" | undefined = undefined;
    if (r.batch) {
      const matchStd = r.batch.match(/(9th|10th|11th|12th)/i);
      if (matchStd) {
        const raw = matchStd[1].toLowerCase();
        if (raw.startsWith("9")) resolvedClass = "9th";
        else if (raw.startsWith("10")) resolvedClass = "10th";
        else if (raw.startsWith("11")) resolvedClass = "11th";
        else if (raw.startsWith("12")) resolvedClass = "12th";
      }
    }

    return {
      id: r.id,
      name: r.name,
      phone: r.phone,
      email: r.studentEmail || r.email || null,
      photoUrl: r.studentPhotoUrl || r.userPhotoUrl || null,
      role: (r.role === "TEACHER" ? "ADMIN" : r.role) as Role,
      className: resolvedClass || null,
      batch: r.batch || null,
      rollNo: r.rollNo || null,
      schoolName: r.schoolName || null,
      parentPhone: r.parentPhone || null,
      dob: r.dob ? String(r.dob) : null,
      address: r.address || null,
      paymentPlan: r.paymentPlan || null,
      feeDueDay: r.feeDueDay || null,
      dateOfAdmission: r.dateOfAdmission ? String(r.dateOfAdmission) : null,
    };
  }

  async updateProfile(
    userId: number,
    data: { name?: string; phone?: string; email?: string; photoUrl?: string; address?: string; dob?: string },
    callerRole?: string
  ) {
    let effectiveUserId = userId;

    if (callerRole === "ADMIN" || callerRole === "TEACHER") {
      const adminRows = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(or(eq(usersTable.phone, "9999999999"), eq(usersTable.role, "TEACHER")))
        .limit(1);
      if (adminRows.length > 0) {
        effectiveUserId = adminRows[0].id;
      } else {
        effectiveUserId = 990001;
      }
    }

    if (effectiveUserId >= 990000) {
      const demo = DEMO_USERS.find((u) => u.id === effectiveUserId);
      if (demo) {
        if (data.name) demo.name = data.name.trim();
        if (data.phone) demo.phone = data.phone.trim();
        return await this.getProfile(effectiveUserId, callerRole);
      }
    }

    // 1. Update usersTable
    const userUpdates: Record<string, any> = {};
    if (data.name) userUpdates.name = data.name.trim();
    if (data.phone) userUpdates.phone = data.phone.trim();
    if (data.email !== undefined) userUpdates.email = data.email?.trim() || null;
    if (data.photoUrl !== undefined) userUpdates.photoUrl = data.photoUrl || null;

    if (Object.keys(userUpdates).length > 0) {
      await db.update(usersTable).set(userUpdates).where(eq(usersTable.id, effectiveUserId));
    }

    // 2. If student record exists, also update studentsTable
    const studentUpdates: Record<string, any> = {};
    if (data.photoUrl !== undefined) studentUpdates.photoUrl = data.photoUrl || null;
    if (data.email !== undefined) studentUpdates.email = data.email?.trim() || null;
    if (data.address !== undefined) studentUpdates.address = data.address?.trim() || null;
    if (data.dob !== undefined) studentUpdates.dob = data.dob || null;

    if (Object.keys(studentUpdates).length > 0) {
      await db.update(studentsTable).set(studentUpdates).where(eq(studentsTable.userId, effectiveUserId));
    }

    return await this.getProfile(effectiveUserId, callerRole);
  }

  async changePassword(userId: number, oldPass: string, newPass: string, callerRole?: string) {
    let effectiveUserId = userId;

    if (callerRole === "ADMIN" || callerRole === "TEACHER") {
      const adminRows = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(or(eq(usersTable.phone, "9999999999"), eq(usersTable.role, "TEACHER")))
        .limit(1);
      if (adminRows.length > 0) {
        effectiveUserId = adminRows[0].id;
      } else {
        effectiveUserId = 990001;
      }
    }

    const [user] = await db
      .select({ password: usersTable.password })
      .from(usersTable)
      .where(eq(usersTable.id, effectiveUserId))
      .limit(1);

    if (!user) throw new Error("User not found");

    const match = await bcrypt.compare(oldPass, user.password);
    if (!match) throw new Error("Current password does not match");

    const hashedPassword = await bcrypt.hash(newPass, 10);
    await db.update(usersTable).set({ password: hashedPassword }).where(eq(usersTable.id, effectiveUserId));
    return { success: true };
  }
}

export const authService = new AuthService();
