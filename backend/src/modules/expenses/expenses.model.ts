/**
 * Expenses Domain Model
 * Encapsulates expense tracking, categories, and monthly institute outflow aggregates.
 */

export interface ExpenseEntity {
  id: number;
  title: string;
  amount: string;
  category: string;
  paymentMode?: string | null;
  vendorName?: string | null;
  receiptUrl?: string | null;
  expenseDate: string;
  createdAt?: string | Date;
}

export interface ExpenseListSummaryModel {
  totalAmount: string;
  count: number;
  data: ExpenseEntity[];
}

export function computeTotalExpenses(expenses: ExpenseEntity[]): number {
  return expenses.reduce((sum, e) => {
    const num = parseFloat(String(e.amount).replace(/[^0-9.]/g, "")) || 0;
    return sum + num;
  }, 0);
}
