import React, { useState, useEffect } from "react";
import {
  HeroReceiptIcon as Receipt,
  HeroCheckIcon as Check,
} from "../../../../components/common/HeroIcons";
import { toast } from "sonner";
import {
  CommonModal,
  CommonInput,
  CommonSelect,
  CommonButton,
  CommonDatePicker,
  CommonFileDropzone,
} from "../../../../components/common";
import { useCreateExpenseMutation, useUpdateExpenseMutation } from "../expenses.queries";
import { ExpenseItem } from "../expenses.api";
import { createExpenseSchema } from "../expenses.schema";

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ExpenseItem | null;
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
  initialData,
}) => {
  const isEdit = Boolean(initialData?.id);
  const todayStr = new Date().toISOString().split("T")[0];

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("PRINTING_XEROX");
  const [paymentMode, setPaymentMode] = useState<string>("UPI");
  const [vendorName, setVendorName] = useState<string>("");
  const [receiptUrl, setReceiptUrl] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [expenseDate, setExpenseDate] = useState(todayStr);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateExpenseMutation();
  const updateMutation = useUpdateExpenseMutation();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setTitle(initialData.title || "");
      setAmount(initialData.amount !== undefined ? String(initialData.amount) : "");
      setCategory(initialData.category || "GENERAL");
      setPaymentMode(initialData.paymentMode || "UPI");
      setVendorName(initialData.vendorName || "");
      setReceiptUrl(initialData.receiptUrl || "");
      setExpenseDate(
        (initialData.expenseDate || initialData.date || todayStr).slice(0, 10)
      );
    } else {
      setTitle("");
      setAmount("");
      setCategory("PRINTING_XEROX");
      setPaymentMode("UPI");
      setVendorName("");
      setReceiptUrl("");
      setExpenseDate(todayStr);
    }
    setSelectedFile(null);
    setErrors({});
  }, [initialData, isOpen, todayStr]);

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (!file) {
      setReceiptUrl("");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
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

    const payload = {
      title: title.trim(),
      amount: numAmount,
      category,
      paymentMode,
      vendorName: vendorName.trim(),
      receiptUrl: isEdit ? receiptUrl : receiptUrl || undefined,
      expenseDate,
    };

    if (isEdit && initialData?.id) {
      updateMutation.mutate(
        { id: initialData.id, data: payload },
        {
          onSuccess: () => {
            onClose();
          },
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          onClose();
        },
      });
    }
  };

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<Receipt className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
      title={isEdit ? "Edit Expense Record" : "Record Classroom Expense (Kharch Entry)"}
      subtitle={
        isEdit
          ? "Update bill amount, category, payee, or receipt attachment."
          : "Log institute operational running costs, vendor invoices, and bills."
      }
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <CommonButton variant="flat" onPress={onClose} className="h-10 px-4">
            Cancel
          </CommonButton>
          <CommonButton
            variant="primary"
            onPress={handleSubmit}
            isLoading={isSubmitting}
            startContent={!isSubmitting && <Check className="w-4 h-4" />}
            className="h-10 px-5 font-bold"
          >
            {isEdit ? "Save Changes" : "Record Expense"}
          </CommonButton>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="space-y-4"
      >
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
            value={amount}
            onValueChange={setAmount}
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

        <CommonFileDropzone
          label="Cash Memo / Bill Slip (Optional)"
          helperText="JPG, PNG, WEBP, or PDF up to 10MB"
          maxSize={10 * 1024 * 1024}
          value={selectedFile}
          currentFileUrl={receiptUrl}
          onFileChange={handleFileChange}
          disabled={isSubmitting}
        />
      </form>
    </CommonModal>
  );
};

export default AddExpenseModal;
