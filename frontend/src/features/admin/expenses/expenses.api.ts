import { trpc } from "../../../lib/trpc";

export interface ExpenseItem {
  id: string | number;
  category: "RENT" | "ELECTRICITY" | "PRINTING_XEROX" | "STATIONERY" | "MAINTENANCE" | string;
  title: string;
  amount: number;
  date?: string;
  expenseDate?: string;
  paymentMode?: "UPI" | "CASH" | "NET_BANKING" | "CHEQUE" | string;
  vendorName?: string | null;
  receiptUrl?: string | null;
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

export type UpdateExpenseDTO = Partial<CreateExpenseDTO>;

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

  async update(id: number | string, data: UpdateExpenseDTO) {
    const res = await trpc.expenses.update.mutate({
      id: Number(id),
      ...data,
    });
    return res as unknown as ExpenseItem;
  },

  async delete(id: number | string) {
    const res = await trpc.expenses.delete.mutate(Number(id));
    return res;
  },
};
