import { trpc } from "../../../lib/trpc";
import { PaymentQrConfig, SubmitStudentFeePaymentDTO } from "@meraki/shared";

export interface StudentFeeReceipt {
  id: string | number;
  receiptNo?: string;
  month: string;
  amount?: number;
  amountDue?: number | string;
  amountPaid?: number | string;
  dueDate?: string | null;
  paymentDate?: string | null;
  paymentMode?: "UPI" | "CASH" | "NET_BANKING" | string | null;
  transactionId?: string | null;
  status: "PAID" | "PENDING" | "VERIFICATION" | "OVERDUE" | string;
  isReminderDue?: boolean;
  daysRemaining?: number | null;
  lastReminderSentDate?: string | null;
  reminderCount?: number;
}

export const studentFeesApi = {
  async getByStudent(studentId: number): Promise<StudentFeeReceipt[]> {
    const res = await trpc.fees.byStudent.query(studentId);
    return (res as unknown as StudentFeeReceipt[]) || [];
  },

  async getQrConfig(): Promise<PaymentQrConfig> {
    return await trpc.fees.getPaymentQrConfig.query();
  },

  async submitQrPayment(data: SubmitStudentFeePaymentDTO) {
    return await trpc.fees.submitStudentPayment.mutate(data);
  },
};
