import { db } from "../../plugins/db.js";
import { expensesTable } from "../../db/schemas/index.js";
import { cacheManager } from "../../core/redis.js";
import { appLogger } from "../../core/logger.js";
import { ExpenseEntity, ExpenseListSummaryModel, computeTotalExpenses } from "./expenses.model.js";

export class ExpensesService {
  async listExpenses(month?: string): Promise<ExpenseListSummaryModel> {
    const cacheKey = `coaching:expenses:${month || "all"}`;

    const expenses = await cacheManager.getOrSet(
      cacheKey,
      async () => {
        try {
          const rows = await db.select().from(expensesTable);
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

    try {
      const [record] = await db
        .insert(expensesTable)
        .values({
          title: data.title,
          amount: amountStr,
          category: data.category || "General",
          paymentMode: data.paymentMode || "UPI",
          vendorName: data.vendorName || null,
          receiptUrl: data.receiptUrl || null,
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
}

export const expensesService = new ExpensesService();
