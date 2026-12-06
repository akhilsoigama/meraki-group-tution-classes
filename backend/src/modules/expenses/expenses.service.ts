import { desc, eq } from "drizzle-orm";
import { db } from "../../plugins/db.js";
import { expensesTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { saveBase64File, deletePhysicalFile } from "../../core/fileStorage.js";
import { ExpenseEntity, ExpenseListSummaryModel, computeTotalExpenses } from "./expenses.model.js";

export class ExpensesService {
  async listExpenses(month?: string): Promise<ExpenseListSummaryModel> {
    const cacheKey = `coaching:expenses:${month || "all"}`;

    const expenses = await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const rows = await db
            .select()
            .from(expensesTable)
            .orderBy(desc(expensesTable.expenseDate), desc(expensesTable.id));
          return rows || [];
        } catch (err) {
          appLogger.error("ExpensesService.listExpenses error", err);
          return [];
        }
      },
      300
    );

    const total = computeTotalExpenses(expenses as ExpenseEntity[]);

    return {
      totalAmount: `₹${total.toLocaleString("en-IN")}`,
      count: expenses.length,
      data: expenses as ExpenseEntity[],
    };
  }

  async createExpense(data: {
    title: string;
    amount: string | number;
    category?: string;
    expenseDate?: string;
    paymentMode?: string;
    vendorName?: string;
    receiptUrl?: string;
  }): Promise<ExpenseEntity> {
    const date = data.expenseDate || new Date().toISOString().split("T")[0];
    const amountStr = String(data.amount);
    const savedReceiptUrl = data.receiptUrl
      ? await saveBase64File(data.receiptUrl, "expenses", "receipt")
      : null;

    try {
      const [record] = await db
        .insert(expensesTable)
        .values({
          title: data.title,
          amount: amountStr,
          category: data.category || "General",
          paymentMode: data.paymentMode || "UPI",
          vendorName: data.vendorName || null,
          receiptUrl: savedReceiptUrl,
          expenseDate: date,
        })
        .returning();

      await cacheManager.delPrefix("coaching:expenses");
      appLogger.info(`Created expense '${data.title}' of amount ₹${amountStr}`);
      return record as ExpenseEntity;
    } catch (err) {
      appLogger.error("ExpensesService.createExpense error", err);
      await cacheManager.delPrefix("coaching:expenses");
      throw err;
    }
  }

  async updateExpense(
    id: number,
    data: {
      title?: string;
      amount?: string | number;
      category?: string;
      expenseDate?: string;
      paymentMode?: string;
      vendorName?: string;
      receiptUrl?: string;
    }
  ): Promise<ExpenseEntity> {
    const [existing] = await db
      .select()
      .from(expensesTable)
      .where(eq(expensesTable.id, id));

    if (!existing) {
      throw new Error(`Expense with ID ${id} not found`);
    }

    let finalReceiptUrl = existing.receiptUrl;
    if (data.receiptUrl !== undefined) {
      if (!data.receiptUrl) {
        if (existing.receiptUrl) {
          deletePhysicalFile(existing.receiptUrl);
        }
        finalReceiptUrl = null;
      } else if (data.receiptUrl.startsWith("data:")) {
        if (existing.receiptUrl) {
          deletePhysicalFile(existing.receiptUrl);
        }
        finalReceiptUrl = await saveBase64File(data.receiptUrl, "expenses", "receipt");
      } else {
        finalReceiptUrl = data.receiptUrl;
      }
    }

    const [updated] = await db
      .update(expensesTable)
      .set({
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.amount !== undefined ? { amount: String(data.amount) } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.paymentMode !== undefined ? { paymentMode: data.paymentMode } : {}),
        ...(data.vendorName !== undefined ? { vendorName: data.vendorName || null } : {}),
        ...(data.expenseDate !== undefined ? { expenseDate: data.expenseDate } : {}),
        receiptUrl: finalReceiptUrl,
      })
      .where(eq(expensesTable.id, id))
      .returning();

    await cacheManager.delPrefix("coaching:expenses");
    appLogger.info(`Updated expense ID ${id}`);
    return updated as ExpenseEntity;
  }

  async deleteExpense(id: number): Promise<{ deleted: boolean; id: number }> {
    const [existing] = await db
      .select()
      .from(expensesTable)
      .where(eq(expensesTable.id, id));

    if (!existing) {
      throw new Error(`Expense with ID ${id} not found`);
    }

    await db.delete(expensesTable).where(eq(expensesTable.id, id));

    if (existing.receiptUrl) {
      deletePhysicalFile(existing.receiptUrl);
    }

    await cacheManager.delPrefix("coaching:expenses");
    appLogger.info(`Deleted expense ID ${id}`);
    return { deleted: true, id };
  }
}

export const expensesService = new ExpensesService();
