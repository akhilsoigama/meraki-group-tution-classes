import { trpc } from "../../../lib/trpc";

export interface ExpenseItem {
  id: string | number;
  category: "RENT" | "ELECTRICITY" | "PRINTING_XEROX" | "STATIONERY" | "MAINTENANCE" | string;
  title: string;
  amount: number;
  date?: string;
  expenseDate?: string;
  paymentMode?: "UPI" | "CASH" | "NET_BANKING" | "CHEQUE" | string;
  vendorName?: string;
  receiptUrl?: string;
}

export interface CreateExpenseDTO {
  title: string;
  amount: number;
  category?: string;
  expenseDate?: string;
  paymentMode?: string;
  vendorName?: string;
  receiptUrl?: string;
}

export const expensesApi = {
  async list(month?: string): Promise<ExpenseItem[]> {
    const res = await trpc.expenses.list.query(month);
    const items = (res as any)?.data || (Array.isArray(res) ? res : []);
    return items.map((i: any) => ({
      ...i,
      amount: Number(i.amount) || 0,
    })) as ExpenseItem[];
  },

  async create(data: CreateExpenseDTO) {
    const res = await trpc.expenses.create.mutate(data);
    return res as unknown as ExpenseItem;
  },
};
