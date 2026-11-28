import React, { useState, useRef } from "react";
import { CopyDocumentBulkIcon, Camera, CheckIcon } from "@heroui/shared-icons";
import { Button } from "@heroui/react";
import { toast } from "sonner";
import {
  CommonModal,
  CommonInput,
  CommonSelect,
  CommonButton,
  CommonDatePicker,
} from "../../../../components/common";
import { useCreateExpenseMutation } from "../expenses.queries";
import { createExpenseSchema } from "../expenses.schema";

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_OPTIONS = [
  { value: "RENT", label: "Building / Classroom Rent" },
  { value: "ELECTRICITY", label: "Electricity & AC Bill" },
  { value: "PRINTING_XEROX", label: "Question Papers Xerox & Printing" },
  { value: "STATIONERY", label: "Markers, Dusters & Registers" },
  { value: "MAINTENANCE", label: "Benches & Facility Maintenance" },
  { value: "STAFF_SALARY", label: "Faculty / Support Staff Honorarium" },
  { value: "REFRESHMENTS", label: "Student Events & Faculty Tea" },
  { value: "GENERAL", label: "Other General Operational Cost" },
];

const PAYMENT_MODE_OPTIONS = [
  { value: "UPI", label: "UPI (GPay / PhonePe / Paytm)" },
  { value: "CASH", label: "Cash Payment" },
  { value: "NET_BANKING", label: "Net Banking / Bank Transfer (NEFT/IMPS)" },
  { value: "CHEQUE", label: "Bank Cheque" },
];

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState<number | string>("");
  const [category, setCategory] = useState<string>("PRINTING_XEROX");
  const [paymentMode, setPaymentMode] = useState<string>("UPI");
  const [vendorName, setVendorName] = useState<string>("");
  const [receiptUrl, setReceiptUrl] = useState<string>("");
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split("T")[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMutation = useCreateExpenseMutation();

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        toast.error("Receipt slip should be less than 3MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptUrl(reader.result as string);
        toast.success("Bill / Receipt slip attached!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setErrors({});

    const numAmount = Number(amount);
    const validation = createExpenseSchema.safeParse({
      title,
      amount: numAmount,
      category,
      expenseDate,
      paymentMode,
      vendorName,
      receiptUrl,
    });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field) fieldErrors[String(field)] = issue.message;
      });
      setErrors(fieldErrors);
      toast.error(validation.error.issues[0]?.message || "Validation failed");
      return;
    }

    createMutation.mutate(
      {
        title: title.trim(),
        amount: numAmount,
        category,
        paymentMode,
        vendorName: vendorName.trim() || undefined,
        receiptUrl: receiptUrl || undefined,
        expenseDate,
      },
      {
        onSuccess: () => {
          setTitle("");
          setAmount("");
          setVendorName("");
          setReceiptUrl("");
          setErrors({});
          onClose();
        },
      }
    );
  };

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<CopyDocumentBulkIcon className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
      title="Record Classroom Expense (Kharch Entry)"
      subtitle="Log institute operational running costs, vendor invoices, and bills."
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <CommonButton variant="flat" onPress={onClose} className="h-10 px-4">
            Cancel
          </CommonButton>
          <CommonButton
            variant="primary"
            onPress={handleSubmit}
            isLoading={createMutation.isPending}
            startContent={!createMutation.isPending && <CheckIcon className="w-4 h-4" />}
            className="h-10 px-5 font-bold"
          >
            Record Expense
          </CommonButton>
        </div>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
        <CommonInput
          label="Expense Title / Description"
          placeholder="e.g. Class 10th & 12th Test Question Papers Xerox"
          value={title}
          onValueChange={setTitle}
          required
          errorMessage={errors.title}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <CommonInput
            label="Amount (₹)"
            type="number"
            placeholder="2400"
            value={String(amount)}
            onValueChange={(val) => setAmount(val)}
            required
            errorMessage={errors.amount}
          />
          <CommonSelect
            label="Expense Category"
            value={category}
            onValueChange={setCategory}
            options={CATEGORY_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <CommonSelect
            label="Payment Mode"
            value={paymentMode}
            onValueChange={setPaymentMode}
            options={PAYMENT_MODE_OPTIONS}
          />

          <CommonInput
            label="Vendor / Payee Name"
            placeholder="e.g. Sharma Stationery / Torrent Power"
            value={vendorName}
            onValueChange={setVendorName}
            helperText="Company, shop, or person who received payment"
          />
        </div>

        <CommonDatePicker
          label="Payment Date"
          value={expenseDate}
          onValueChange={setExpenseDate}
          required
          errorMessage={errors.expenseDate}
        />

        {/* Bill / Receipt Slip Upload */}
        <div className="p-3.5 rounded-xl border border-dashed border-meraki-border dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/40">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={handleReceiptUpload}
          />
          {receiptUrl ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={receiptUrl}
                  alt="Receipt Preview"
                  className="w-12 h-12 object-cover rounded-lg border border-slate-200 dark:border-zinc-700"
                />
                <div>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold font-mono block">
                    Receipt Slip Attached ✓
                  </span>
                  <span className="text-[10px] text-zinc-400">Cash memo / bill attached for audit</span>
                </div>
              </div>
              <Button
                size="sm"
                variant="light"
                color="danger"
                className="text-xs font-bold cursor-pointer"
                onPress={() => setReceiptUrl("")}
              >
                Remove
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="flat"
              startContent={<Camera fill="currentColor" className="w-3.5 h-3.5 text-meraki-teal" />}
              className="w-full text-xs font-bold text-meraki-teal bg-meraki-teal/10 hover:bg-meraki-teal/20 rounded-lg cursor-pointer font-heading"
              onPress={() => fileInputRef.current?.click()}
            >
              Attach Cash Memo / Bill Photo (Optional)
            </Button>
          )}
        </div>
      </form>
    </CommonModal>
  );
};

export default AddExpenseModal;
