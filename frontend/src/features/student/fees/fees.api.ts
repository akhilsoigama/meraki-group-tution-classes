import { trpc } from "../../../lib/trpc";

export interface StudentFeeReceipt {
  id: string | number;
  receiptNo: string;
  month: string;
  amount: number;
  paymentDate: string;
  paymentMode: "UPI" | "CASH" | "NET_BANKING" | string;
  transactionId?: string;
  status: "PAID" | "PENDING" | "OVERDUE" | string;
}

export const studentFeesApi = {
  async getByStudent(studentId: number): Promise<StudentFeeReceipt[]> {
    const res = await trpc.fees.byStudent.query(studentId);
    return (res as unknown as StudentFeeReceipt[]) || [];
  },
};
