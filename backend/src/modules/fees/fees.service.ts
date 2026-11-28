import { eq, and, ilike } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { feesTable, studentsTable, usersTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import {
  FeeListItemModel,
  FeeReminderDetailsModel,
  calculateDueDays,
} from "./fees.model.js";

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
            })
            .from(feesTable)
            .innerJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
            .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id));

          const rows =
            conditions.length > 0
              ? await query.where(and(...conditions))
              : await query;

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
            .where(eq(feesTable.studentId, studentId));
          return rows || [];
        } catch (err) {
          appLogger.error(`FeesService.getStudentFees(${studentId}) error`, err);
          return [];
        }
      },
      180
    );
  }

  async generateFeeReminder(feeId: number): Promise<FeeReminderDetailsModel> {
    const rows = await db
      .select({
        id: feesTable.id,
        month: feesTable.month,
        amountDue: feesTable.amountDue,
        dueDate: feesTable.dueDate,
        studentName: usersTable.name,
        parentPhone: studentsTable.parentPhone,
      })
      .from(feesTable)
      .innerJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
      .where(eq(feesTable.id, feeId))
      .limit(1);

    if (!rows || rows.length === 0) {
      throw new Error(`Fee installment record with ID ${feeId} not found`);
    }

    const fee = rows[0];
    const parentPhone = fee.parentPhone || "";
    const cleanPhone = parentPhone.replace(/\D/g, "");
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const dueFormatted = fee.dueDate
      ? new Date(fee.dueDate).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "the upcoming due date";

    const reminderText = `Dear Parent, this is a gentle reminder from Radhe Coaching Institute regarding the tuition fee installment of ₹${Number(
      fee.amountDue
    ).toLocaleString("en-IN")} for ${fee.studentName} (${fee.month}), due on ${dueFormatted}. Kindly complete the payment via UPI to radhecoaching@upi or visit the institute office. Thank you!`;

    const whatsappUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(reminderText)}`
      : `https://wa.me/?text=${encodeURIComponent(reminderText)}`;

    return {
      feeId: fee.id,
      studentName: fee.studentName,
      month: fee.month,
      amountDue: fee.amountDue,
      dueDate: fee.dueDate,
      recipientPhone: parentPhone,
      message: reminderText,
      whatsappUrl,
    };
  }
}

export const feesService = new FeesService();
