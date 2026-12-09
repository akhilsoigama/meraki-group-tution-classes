import bcrypt from "bcrypt";
import crypto from "crypto";
import { eq, or } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { usersTable, studentsTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { brevoService } from "../../core/brevo.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { AuthUserModel, Role } from "./auth.model.js";

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

export class AuthService {
  private sessionCacheKey(userId: number): string {
    return `active_session:${userId}`;
  }

  /**
   * Generates a new single-device session ID and overwrites any previous active session.
   */
  async createActiveSession(userId: number): Promise<string> {
    const sessionId = crypto.randomUUID();
    await db
      .update(usersTable)
      .set({ activeSessionId: sessionId })
      .where(eq(usersTable.id, userId));
    await cacheManager.set(this.sessionCacheKey(userId), { sid: sessionId }, 60 * 60 * 24 * 30);
    return sessionId;
  }

  /**
   * Reads the user's current active session ID from cache, falling back to PostgreSQL.
   */
  async getActiveSessionId(userId: number): Promise<string | null> {
    const cacheKey = this.sessionCacheKey(userId);
    const cached = await cacheManager.get<{ sid: string | null }>(cacheKey);
    if (cached !== null) {
      return cached.sid;
    }

    const [row] = await db
      .select({ activeSessionId: usersTable.activeSessionId })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    const sid = row?.activeSessionId ?? null;
    await cacheManager.set(cacheKey, { sid }, 60 * 60 * 24 * 30);
    return sid;
  }

  /**
   * Invalidates the active session in PostgreSQL and cache.
   */
  async clearActiveSession(userId: number): Promise<void> {
    await db
      .update(usersTable)
      .set({ activeSessionId: null })
      .where(eq(usersTable.id, userId));
    await cacheManager.set(this.sessionCacheKey(userId), { sid: null }, 60 * 60 * 24 * 30);
  }

  private async resolveEffectiveUserId(userId: number, callerRole?: string): Promise<number | null> {
    const [direct] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (direct) return direct.id;

    if (callerRole === "ADMIN" || callerRole === "TEACHER") {
      const [adminRow] = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(or(eq(usersTable.role, "TEACHER"), eq(usersTable.role, "ADMIN")))
        .limit(1);
      if (adminRow) return adminRow.id;
    }

    return null;
  }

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
              "Your student account is inactive. Please contact coaching administration."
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
      appLogger.error("AuthService.authenticateUser DB error", err);
    }

    return null;
  }

  async getProfile(userId: number, callerRole?: string) {
    const effectiveUserId = await this.resolveEffectiveUserId(userId, callerRole);
    if (!effectiveUserId) return null;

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
      const inactiveErr = new Error(
        "Your student account is inactive. Please contact coaching administration."
      );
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
    const effectiveUserId = await this.resolveEffectiveUserId(userId, callerRole);
    if (!effectiveUserId) throw new Error("User not found");

    let resolvedPhotoUrl: string | null | undefined = undefined;
    if (data.photoUrl !== undefined) {
      const [existingUser] = await db
        .select({ photoUrl: usersTable.photoUrl })
        .from(usersTable)
        .where(eq(usersTable.id, effectiveUserId))
        .limit(1);

      if (!data.photoUrl) {
        if (existingUser?.photoUrl) deletePhysicalFile(existingUser.photoUrl);
        resolvedPhotoUrl = null;
      } else if (data.photoUrl.startsWith("data:")) {
        if (existingUser?.photoUrl) deletePhysicalFile(existingUser.photoUrl);
        resolvedPhotoUrl = await saveBase64File(data.photoUrl, "profiles", "avatar");
      } else {
        resolvedPhotoUrl = data.photoUrl;
      }
    }

    // 1. Update usersTable
    const userUpdates: Record<string, any> = {};
    if (data.name) userUpdates.name = data.name.trim();
    if (data.phone) userUpdates.phone = data.phone.trim();
    if (data.email !== undefined) userUpdates.email = data.email?.trim() || null;
    if (resolvedPhotoUrl !== undefined) userUpdates.photoUrl = resolvedPhotoUrl;

    if (Object.keys(userUpdates).length > 0) {
      await db.update(usersTable).set(userUpdates).where(eq(usersTable.id, effectiveUserId));
    }

    // 2. If student record exists, also update studentsTable
    const studentUpdates: Record<string, any> = {};
    if (resolvedPhotoUrl !== undefined) studentUpdates.photoUrl = resolvedPhotoUrl;
    if (data.email !== undefined) studentUpdates.email = data.email?.trim() || null;
    if (data.address !== undefined) studentUpdates.address = data.address?.trim() || null;
    if (data.dob !== undefined) studentUpdates.dob = data.dob || null;

    if (Object.keys(studentUpdates).length > 0) {
      await db.update(studentsTable).set(studentUpdates).where(eq(studentsTable.userId, effectiveUserId));
    }

    return await this.getProfile(effectiveUserId, callerRole);
  }

  async changePassword(userId: number, oldPass: string, newPass: string, callerRole?: string) {
    const effectiveUserId = await this.resolveEffectiveUserId(userId, callerRole);
    if (!effectiveUserId) throw new Error("User not found");

    const [user] = await db
      .select({ password: usersTable.password })
      .from(usersTable)
      .where(eq(usersTable.id, effectiveUserId))
      .limit(1);

    if (!user) throw new Error("User not found");

    const match = await bcrypt.compare(oldPass, user.password);
    if (!match) throw new Error("Current password does not match");

    const hashedPassword = await bcrypt.hash(newPass, 10);
    await db
      .update(usersTable)
      .set({ password: hashedPassword, activeSessionId: null })
      .where(eq(usersTable.id, effectiveUserId));
    await cacheManager.set(this.sessionCacheKey(effectiveUserId), { sid: null }, 60 * 60 * 24 * 30);
    return { success: true };
  }

  async requestPasswordReset(phone: string): Promise<{
    success: boolean;
    delivery: "EMAIL" | "CONTACT_ADMIN";
    maskedEmail?: string;
    message: string;
  }> {
    let rows: Array<{
      id: number;
      name: string;
      role: string;
      userEmail: string | null;
      studentEmail: string | null;
      studentStatus: string | null;
    }>;

    try {
      rows = await db
        .select({
          id: usersTable.id,
          name: usersTable.name,
          role: usersTable.role,
          userEmail: usersTable.email,
          studentEmail: studentsTable.email,
          studentStatus: studentsTable.status,
        })
        .from(usersTable)
        .leftJoin(studentsTable, eq(usersTable.id, studentsTable.userId))
        .where(eq(usersTable.phone, phone))
        .limit(1);
    } catch (err) {
      appLogger.error("[AuthService] PostgreSQL lookup failed during password reset request", err);
      return {
        success: false,
        delivery: "CONTACT_ADMIN",
        message:
          "Unable to connect to the database server. Please try again shortly or contact institute administration.",
      };
    }

    if (!rows || rows.length === 0) {
      return {
        success: false,
        delivery: "CONTACT_ADMIN",
        message:
          "No active account or linked email found for this mobile number. Please contact institute administration to reset your password.",
      };
    }

    const userRow = rows[0];
    if (userRow.role === "STUDENT" && userRow.studentStatus?.toUpperCase() === "INACTIVE") {
      throw new Error("Your student account is inactive. Please contact coaching administration.");
    }

    const email = (userRow.studentEmail || userRow.userEmail || "").trim();
    if (!email || !process.env.BREVO_API_KEY) {
      return {
        success: false,
        delivery: "CONTACT_ADMIN",
        message:
          "Registered email or OTP service is unavailable for this account. Please contact institute administration to reset your password.",
      };
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    await cacheManager.set(
      `pwd_reset:${phone}`,
      { userId: userRow.id, otp, attemptsLeft: 5 },
      600 // 10 minutes
    );

    const sent = await brevoService.sendPasswordResetOtpEmail({
      name: userRow.name,
      email,
      otp,
    });

    if (!sent) {
      await cacheManager.del(`pwd_reset:${phone}`);
      return {
        success: false,
        delivery: "CONTACT_ADMIN",
        message:
          "Failed to send OTP email. Please try again shortly or contact institute administration.",
      };
    }

    return {
      success: true,
      delivery: "EMAIL",
      maskedEmail: maskEmail(email),
      message: `A 6-digit OTP has been sent to your registered email (${maskEmail(email)}).`,
    };
  }

  async resetPasswordWithOtp(phone: string, otp: string, newPass: string): Promise<{ success: boolean }> {
    const cacheKey = `pwd_reset:${phone}`;
    const stored = await cacheManager.get<{ userId: number; otp: string; attemptsLeft: number }>(cacheKey);

    if (!stored) {
      throw new Error("OTP has expired or was not requested. Please request a new OTP.");
    }

    const expectedBuf = Buffer.from(stored.otp, "utf8");
    const providedBuf = Buffer.from(otp, "utf8");
    const isMatch =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!isMatch) {
      const nextAttempts = (stored.attemptsLeft || 1) - 1;
      if (nextAttempts <= 0) {
        await cacheManager.del(cacheKey);
        throw new Error("Maximum invalid OTP attempts reached. Please request a new OTP.");
      }
      await cacheManager.set(cacheKey, { ...stored, attemptsLeft: nextAttempts }, 600);
      throw new Error(`Invalid OTP. Remaining attempts: ${nextAttempts}`);
    }

    const hashedPassword = await bcrypt.hash(newPass, 10);
    try {
      await db
        .update(usersTable)
        .set({ password: hashedPassword, activeSessionId: null })
        .where(eq(usersTable.id, stored.userId));
      await cacheManager.set(this.sessionCacheKey(stored.userId), { sid: null }, 60 * 60 * 24 * 30);
    } catch (err) {
      appLogger.error("[AuthService] PostgreSQL update failed during password reset", err);
      throw new Error("Unable to connect to the database server. Please try again shortly.");
    }

    await cacheManager.del(cacheKey);
    appLogger.info(`Password reset completed via OTP for phone ending ${phone.slice(-4)}`);
    return { success: true };
  }
}

export const authService = new AuthService();
