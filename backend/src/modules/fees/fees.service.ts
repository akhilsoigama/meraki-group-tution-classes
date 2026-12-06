import { eq, and, or, ilike, desc, sql } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { feesTable, studentsTable, usersTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { brevoService } from "../../core/brevo.js";
import {
  FeeListItemModel,
  calculateDueDays,
  getTodayISTDateString,
} from "./fees.model.js";

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

let isProcessingReminders = false;

export class FeesService {
  async listFees(params?: { month?: string; status?: string }): Promise<FeeListItemModel[]> {
    const { month, status } = params || {};
    const cacheKey = `coaching:fees:${month || "all"}:${status || "all"}`;

    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const conditions = [];
          if (month && month.toLowerCase() !== "all") {
            conditions.push(ilike(feesTable.month, `%${month}%`));
          }
          if (status && status.toUpperCase() !== "ALL") {
            conditions.push(eq(feesTable.status, status.toUpperCase() as any));
          }

          const query = db
            .select({
              id: feesTable.id,
              studentId: feesTable.studentId,
              studentName: usersTable.name,
              rollNo: studentsTable.rollNo,
              parentPhone: studentsTable.parentPhone,
              month: feesTable.month,
              amountDue: feesTable.amountDue,
              amountPaid: feesTable.amountPaid,
              paymentMode: feesTable.paymentMode,
              transactionId: feesTable.transactionId,
              status: feesTable.status,
              dueDate: feesTable.dueDate,
              paymentDate: feesTable.paymentDate,
              lastReminderSentDate: feesTable.lastReminderSentDate,
              reminderCount: feesTable.reminderCount,
            })
            .from(feesTable)
            .innerJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id));

          const rows =
            conditions.length > 0
              ? await query.where(and(...conditions)).orderBy(desc(feesTable.id))
              : await query.orderBy(desc(feesTable.id));

          const filtered = rows || [];

          return filtered.map((row) => {
            const { daysRemaining, isReminderDue } = calculateDueDays(row.dueDate, row.status);
            return {
              ...row,
              isReminderDue,
              daysRemaining,
            } as FeeListItemModel;
          });
        } catch (err) {
          appLogger.error("FeesService.listFees error", err);
          return [];
        }
      },
      120
    );
  }

  async collectFee(data: {
    feeId?: number;
    studentId?: number;
    month?: string;
    amountPaid: string | number;
    paymentMode: "UPI" | "CASH";
    transactionId?: string;
  }) {
    const today = new Date().toISOString().split("T")[0];
    const paidAmountStr = String(data.amountPaid);
    const txnId = data.transactionId || `TXN-${Date.now()}`;

    // 1. Update specific installment by ID
    if (data.feeId) {
      const [updated] = await db
        .update(feesTable)
        .set({
          amountPaid: paidAmountStr,
          paymentMode: data.paymentMode,
          transactionId: txnId,
          status: "PAID",
          paymentDate: today,
        })
        .where(eq(feesTable.id, data.feeId))
        .returning();

      await cacheManager.delPrefix("coaching:fees");
      appLogger.info(`Recorded fee installment payment for ID ${data.feeId} amount ₹${paidAmountStr}`);
      return updated;
    }

    // 2. Check if a record exists for student and month
    if (data.studentId && data.month) {
      const [existing] = await db
        .select()
        .from(feesTable)
        .where(and(eq(feesTable.studentId, data.studentId), eq(feesTable.month, data.month)))
        .limit(1);

      if (existing) {
        const [updated] = await db
          .update(feesTable)
          .set({
            amountPaid: paidAmountStr,
            paymentMode: data.paymentMode,
            transactionId: txnId,
            status: "PAID",
            paymentDate: today,
          })
          .where(eq(feesTable.id, existing.id))
          .returning();

        await cacheManager.delPrefix("coaching:fees");
        appLogger.info(`Updated existing fee for student ${data.studentId} month ${data.month}`);
        return updated;
      }

      // 3. Insert new fee record
      const [inserted] = await db
        .insert(feesTable)
        .values({
          studentId: data.studentId,
          month: data.month,
          amountDue: paidAmountStr,
          amountPaid: paidAmountStr,
          paymentMode: data.paymentMode,
          transactionId: txnId,
          status: "PAID",
          paymentDate: today,
        })
        .returning();

      await cacheManager.delPrefix("coaching:fees");
      appLogger.info(`Created new paid fee record for student ${data.studentId} month ${data.month}`);
      return inserted;
    }

    throw new Error("Invalid payment parameters: feeId or (studentId + month) required");
  }

  async getStudentFees(studentId: number) {
    const cacheKey = `coaching:fees:student:${studentId}`;
    return await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const rows = await db
            .select()
            .from(feesTable)
            .where(eq(feesTable.studentId, studentId))
            .orderBy(desc(feesTable.id));
          return (rows || []).map((row) => {
            const { daysRemaining, isReminderDue } = calculateDueDays(row.dueDate, row.status);
            return {
              ...row,
              daysRemaining,
              isReminderDue,
            };
          });
        } catch (err) {
          appLogger.error(`FeesService.getStudentFees(${studentId}) error`, err);
          return [];
        }
      },
      180
    );
  }

  /**
   * Auto-creates the current billing month's PENDING fee installment for ACTIVE students
   * once we are within <= 3 days of their configured `feeDueDay`, if no fee record exists yet for that month.
   */
  private async ensureUpcomingInstallments(todayIST: string): Promise<number> {
    const [yearStr, monthStr] = todayIST.split("-");
    const year = Number(yearStr);
    const monthNum = Number(monthStr); // 1-12
    const monthPrefix = `${yearStr}-${monthStr}-`;
    const monthShort = MONTH_SHORT_NAMES[monthNum - 1] || monthStr;
    const monthLabel = `${monthShort} ${yearStr}`;
    const daysInMonth = new Date(year, monthNum, 0).getDate();

    const activeStudents = await db
      .select({
        id: studentsTable.id,
        feeDueDay: studentsTable.feeDueDay,
        paymentPlan: studentsTable.paymentPlan,
        totalCourseFee: studentsTable.totalCourseFee,
      })
      .from(studentsTable)
      .where(eq(studentsTable.status, "ACTIVE"));

    if (!activeStudents.length) return 0;

    const existingFees = await db
      .select({
        studentId: feesTable.studentId,
        month: feesTable.month,
        dueDate: feesTable.dueDate,
      })
      .from(feesTable)
      .where(
        or(
          sql`${feesTable.dueDate}::text LIKE ${`${monthPrefix}%`}`,
          and(
            ilike(feesTable.month, `%${monthShort}%`),
            ilike(feesTable.month, `%${yearStr}%`)
          )
        )
      );

    let createdCount = 0;

    for (const st of activeStudents) {
      const dueDay = Math.min(Math.max(Number(st.feeDueDay) || 5, 1), daysInMonth);
      const dueDateYmd = `${yearStr}-${monthStr}-${String(dueDay).padStart(2, "0")}`;
      const { isReminderDue } = calculateDueDays(dueDateYmd, "PENDING");
      if (!isReminderDue) continue;

      const hasCurrentMonthFee = existingFees.some((f) => {
        if (f.studentId !== st.id) return false;
        const dueMatch = Boolean(f.dueDate && String(f.dueDate).startsWith(monthPrefix));
        const monthText = String(f.month || "").toLowerCase();
        const labelMatch =
          monthText.includes(monthShort.toLowerCase()) && monthText.includes(yearStr);
        return dueMatch || labelMatch;
      });

      if (hasCurrentMonthFee) continue;

      const courseFee = Number(st.totalCourseFee || 10800) || 10800;
      const installmentAmount =
        st.paymentPlan === "2_MONTHS"
          ? Math.round(courseFee / 3)
          : Math.round(courseFee / 6);

      await db.insert(feesTable).values({
        studentId: st.id,
        month: monthLabel,
        amountDue: String(installmentAmount),
        amountPaid: "0",
        status: "PENDING",
        dueDate: dueDateYmd,
      });

      createdCount += 1;
    }

    return createdCount;
  }

  /**
   * Automatic Daily 3-Day Fee Due Reminder Processor.
   * Sends max 1 reminder per day per unpaid PENDING installment once daysRemaining <= 3,
   * and stops automatically when status becomes PAID.
   */
  async processDailyFeeReminders(): Promise<{
    processedAt: string;
    autoCreatedInstallments: number;
    checkedPending: number;
    remindersProcessed: number;
    emailsSent: number;
  }> {
    const todayIST = getTodayISTDateString();

    if (isProcessingReminders) {
      return {
        processedAt: todayIST,
        autoCreatedInstallments: 0,
        checkedPending: 0,
        remindersProcessed: 0,
        emailsSent: 0,
      };
    }

    isProcessingReminders = true;
    try {
      const autoCreatedInstallments = await this.ensureUpcomingInstallments(todayIST);

      const pendingRows = await db
        .select({
          id: feesTable.id,
          studentId: feesTable.studentId,
          studentName: usersTable.name,
          rollNo: studentsTable.rollNo,
          batch: studentsTable.batch,
          studentEmail: studentsTable.email,
          userEmail: usersTable.email,
          month: feesTable.month,
          amountDue: feesTable.amountDue,
          amountPaid: feesTable.amountPaid,
          status: feesTable.status,
          dueDate: feesTable.dueDate,
          lastReminderSentDate: feesTable.lastReminderSentDate,
          reminderCount: feesTable.reminderCount,
        })
        .from(feesTable)
        .innerJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
        .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
        .where(and(eq(feesTable.status, "PENDING"), eq(studentsTable.status, "ACTIVE")));

      let remindersProcessed = 0;
      let emailsSent = 0;
      const hasBrevoKey = Boolean(process.env.BREVO_API_KEY);

      for (const row of pendingRows) {
        if (!row.dueDate) continue;

        const { daysRemaining, isReminderDue } = calculateDueDays(row.dueDate, row.status);
        if (!isReminderDue || daysRemaining === null) continue;

        const lastSentStr = row.lastReminderSentDate
          ? String(row.lastReminderSentDate).split("T")[0]
          : null;
        if (lastSentStr === todayIST) continue;

        const remainingAmount = Math.max(
          Number(row.amountDue || 0) - Number(row.amountPaid || 0),
          0
        );
        if (remainingAmount <= 0) continue;

        const recipientEmail = row.studentEmail || row.userEmail || "";
        let sentOk = false;

        if (recipientEmail && hasBrevoKey) {
          sentOk = await brevoService.sendFeeDueReminderEmail({
            studentName: row.studentName,
            email: recipientEmail,
            rollNo: row.rollNo,
            month: row.month,
            amountDue: remainingAmount,
            dueDate: String(row.dueDate).split("T")[0],
            daysRemaining,
            batch: row.batch,
          });
          if (sentOk) emailsSent += 1;
        }

        // Only mark today's reminder date if email sent cleanly OR no external email dispatch needed/configured
        if (sentOk || !recipientEmail || !hasBrevoKey) {
          await db
            .update(feesTable)
            .set({
              lastReminderSentDate: todayIST,
              reminderCount: (Number(row.reminderCount) || 0) + 1,
            })
            .where(eq(feesTable.id, row.id));
          remindersProcessed += 1;
        }
      }

      if (autoCreatedInstallments > 0 || remindersProcessed > 0) {
        await cacheManager.delPrefix("coaching:fees");
      }

      if (autoCreatedInstallments > 0 || remindersProcessed > 0) {
        appLogger.info(
          `[FeesReminder] IST=${todayIST} | autoCreated=${autoCreatedInstallments} | reminders=${remindersProcessed} | emails=${emailsSent}`
        );
      }

      return {
        processedAt: todayIST,
        autoCreatedInstallments,
        checkedPending: pendingRows.length,
        remindersProcessed,
        emailsSent,
      };
    } catch (err) {
      appLogger.error("[FeesReminder] processDailyFeeReminders error", err);
      return {
        processedAt: todayIST,
        autoCreatedInstallments: 0,
        checkedPending: 0,
        remindersProcessed: 0,
        emailsSent: 0,
      };
    } finally {
      isProcessingReminders = false;
    }
  }

  getPaymentQrConfig(): { upiId: string; payeeName: string } {
    return {
      upiId: process.env.INSTITUTE_UPI_ID || "merakituition@upi",
      payeeName: process.env.INSTITUTE_PAYEE_NAME || "Meraki Group Tuition Classes",
    };
  }

  async submitStudentPayment(studentId: number, feeId: number, transactionId: string) {
    const cleanTxnId = transactionId.trim();

    const [feeRow] = await db
      .select()
      .from(feesTable)
      .where(and(eq(feesTable.id, feeId), eq(feesTable.studentId, studentId)))
      .limit(1);

    if (!feeRow) {
      throw new Error("Fee installment not found for your student account.");
    }
    if (String(feeRow.status).toUpperCase() === "PAID") {
      throw new Error("This fee installment is already paid.");
    }

    const [existingTxn] = await db
      .select({ id: feesTable.id })
      .from(feesTable)
      .where(eq(feesTable.transactionId, cleanTxnId))
      .limit(1);

    if (existingTxn) {
      throw new Error("This UPI Transaction / UTR ID is already used for another payment.");
    }

    const todayIST = getTodayISTDateString();
    const [updated] = await db
      .update(feesTable)
      .set({
        amountPaid: String(feeRow.amountDue),
        paymentMode: "UPI",
        transactionId: cleanTxnId,
        status: "PAID",
        paymentDate: todayIST,
      })
      .where(eq(feesTable.id, feeId))
      .returning();

    await cacheManager.delPrefix("coaching:fees");
    appLogger.info(
      `[FeesQR] Student #${studentId} paid installment #${feeId} (₹${feeRow.amountDue}) via UPI QR | Ref: ${cleanTxnId}`
    );

    return updated;
  }
}

export const feesService = new FeesService();
