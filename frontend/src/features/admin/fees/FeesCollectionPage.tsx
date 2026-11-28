import React, { useState, useMemo } from "react";
import {
  Card,
  CardBody,
  Button,
  Avatar,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/react";
import {
  InvalidCardIcon,
  SendFilledIcon,
  ForwardIcon,
  InfoCircleIcon,
  CheckIcon,
  CopyDocumentBulkIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import { FeeRecord } from "@meraki/shared";
import { useFeesQuery, useCollectFeeMutation, useFeeReminderMutation } from "./fees.queries";
import { feePaymentSchema } from "./fees.schema";
import {
  CommonInput,
  CommonSelect,
  CommonTableView,
  TableColumnConfig,
  SEOHead,
} from "../../../components/common";

function formatDateDMY(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    const parts = dateStr.split("T")[0].split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day.padStart(2, "0")}-${month.padStart(2, "0")}-${year}`;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${day}-${month}-${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export default function FeesCollectionPage() {
  const [filter, setFilter] = useState<"ALL" | "PAID" | "PENDING" | "REMINDERS">("ALL");

  // Feature-based TanStack Query
  const { data: fees = [], isLoading, refetch } = useFeesQuery();
  const collectMutation = useCollectFeeMutation();
  const reminderMutation = useFeeReminderMutation();

  // Record Payment Modal State
  const {
    isOpen: isPaymentOpen,
    onOpen: openPaymentModal,
    onOpenChange: onPaymentOpenChange,
    onClose: closePaymentModal,
  } = useDisclosure();

  const [paymentForm, setPaymentForm] = useState({
    feeId: 0,
    studentName: "",
    month: "",
    amount: "",
    mode: "UPI" as "UPI" | "CASH",
    transactionId: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredFees = useMemo(() => {
    return (fees as FeeRecord[]).filter((f) => {
      if (filter === "PAID") return f.status === "PAID";
      if (filter === "PENDING") return f.status === "PENDING";
      if (filter === "REMINDERS") return f.status === "PENDING" && (f as any).isReminderDue;
      return true;
    });
  }, [fees, filter]);

  const totalCollected = useMemo(() => {
    return fees
      .filter((f) => f.status === "PAID")
      .reduce((sum, f) => sum + Number(f.amountPaid || f.amountDue || 0), 0);
  }, [fees]);

  const totalPending = useMemo(() => {
    return fees
      .filter((f) => f.status === "PENDING")
      .reduce((sum, f) => sum + Number(f.amountDue || 0), 0);
  }, [fees]);

  const totalRemindersDue = useMemo(() => {
    return fees.filter((f) => f.status === "PENDING" && (f as any).isReminderDue).length;
  }, [fees]);

  const handleSendReminder = async (record: FeeRecord) => {
    try {
      const res = await reminderMutation.mutateAsync(record.id);
      if (res.success && res.whatsappUrl) {
        window.open(res.whatsappUrl, "_blank");
        toast.success(`WhatsApp reminder opened for ${record.studentName}!`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to generate reminder link");
    }
  };

  const startCollectPayment = (record: FeeRecord) => {
    setPaymentForm({
      feeId: record.id,
      studentName: record.studentName ?? "",
      month: record.month,
      amount: String(record.amountDue),
      mode: "UPI",
      transactionId: "",
    });
    setFormErrors({});
    openPaymentModal();
  };

  const handleConfirmPayment = async () => {
    // Validate with Zod
    const result = feePaymentSchema.safeParse({
      feeId: paymentForm.feeId,
      amountPaid: paymentForm.amount,
      paymentMode: paymentForm.mode,
      transactionId: paymentForm.transactionId || undefined,
    });

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((e) => {
        if (e.path[0]) errors[String(e.path[0])] = e.message;
      });
      setFormErrors(errors);
      toast.error(result.error.errors[0]?.message || "Validation failed");
      return;
    }

    try {
      await collectMutation.mutateAsync({
        feeId: paymentForm.feeId,
        amountPaid: paymentForm.amount,
        paymentMode: paymentForm.mode,
        transactionId: paymentForm.transactionId || undefined,
      });

      toast.success(`Recorded ₹${paymentForm.amount} payment for ${paymentForm.studentName}!`);
      closePaymentModal();
    } catch (err: any) {
      toast.error(err.message || "Failed to record payment");
    }
  };

  // Reusable Columns Definition with Baked-in Common Styles
  const columns: TableColumnConfig<FeeRecord>[] = [
    {
      key: "student",
      label: "Student",
      renderCell: (f) => (
        <div className="flex items-center gap-2.5 font-heading">
          <Avatar
            name={f.studentName?.charAt(0) || "S"}
            size="sm"
            className="w-7 h-7 text-[10px] bg-meraki-teal/15 text-meraki-teal font-bold shrink-0"
          />
          <div>
            <span className="font-bold text-meraki-deep-teal dark:text-white block">{f.studentName}</span>
            {f.parentPhone && (
              <span className="text-[10px] text-meraki-muted font-mono block">Parent: {f.parentPhone}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "rollNo",
      label: "Roll No",
      renderCell: (f) => <span className="font-mono text-meraki-muted">{f.rollNo}</span>,
    },
    {
      key: "month",
      label: "Installment",
      renderCell: (f) => <span className="font-medium text-meraki-text dark:text-zinc-300">{f.month}</span>,
    },
    {
      key: "dueDate",
      label: "Due Date",
      renderCell: (f) => {
        const item = f as any;
        return (
          <div className="space-y-0.5 font-mono text-[11px]">
            <span className="text-meraki-text dark:text-zinc-300 font-medium block">
              {formatDateDMY(f.dueDate)}
            </span>
            {f.status === "PENDING" && item.isReminderDue && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-300">
                <InfoCircleIcon fill="currentColor" width={10} height={10} />
                {typeof item.daysRemaining === "number" && item.daysRemaining < 0
                  ? "Overdue"
                  : item.daysRemaining === 0
                  ? "Due Today"
                  : `Due in ${item.daysRemaining ?? 0}d (Alert)`}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      renderCell: (f) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            f.status === "PAID"
              ? "bg-meraki-teal/10 text-meraki-teal border border-meraki-teal/20"
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200"
          }`}
        >
          {f.status}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      renderCell: (f) => (
        <span className="font-black font-mono text-meraki-deep-teal dark:text-white">
          ₹{Number(f.amountDue || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "end",
      renderCell: (f) => {
        const item = f as any;
        return (
          <div className="flex items-center justify-end gap-1.5">
            {f.status === "PENDING" ? (
              <>
                <Button
                  size="sm"
                  startContent={<SendFilledIcon className="w-3 h-3" />}
                  isLoading={reminderMutation.isPending}
                  className={`rounded-xl text-[11px] font-bold text-white shadow-xs font-heading ${
                    item.isReminderDue
                      ? "bg-amber-600 hover:bg-amber-700 animate-pulse"
                      : "bg-meraki-lavender hover:bg-meraki-lavender-hover"
                  }`}
                  onPress={() => handleSendReminder(f)}
                >
                  {item.isReminderDue ? "3-Day Alert" : "Reminder"}
                </Button>
                <Button
                  size="sm"
                  startContent={<InvalidCardIcon className="w-3 h-3" />}
                  className="rounded-xl text-[11px] font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-xs font-heading"
                  onPress={() => startCollectPayment(f)}
                >
                  Collect
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold font-mono text-meraki-muted px-2 py-0.5 bg-slate-100 dark:bg-zinc-800 rounded">
                  {f.paymentMode || "UPI"} • Paid
                </span>
                <Button
                  size="sm"
                  variant="light"
                  startContent={<ForwardIcon className="w-3 h-3" />}
                  className="rounded-xl text-[11px] font-semibold text-meraki-teal hover:bg-meraki-teal/10 font-heading"
                  onPress={() => toast.success(`Receipt downloaded for ${f.studentName}`)}
                >
                  Slip
                </Button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <SEOHead
        title="Fees Collection & Plans"
        description="Track monthly and bi-monthly fee installments, dues, and WhatsApp payment alerts."
      />

      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <InvalidCardIcon width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Fees Collection & 6-Month Plans
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Track student monthly / bi-monthly installment plans, dues, and 3-day WhatsApp alerts.
            </p>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-1 shadow-xs dark:shadow-none hover:border-meraki-teal/40 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 flex flex-col justify-between min-h-[96px] overflow-visible">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
                Total Fees Collected
              </span>
              <div className="p-2 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 shrink-0">
                <InvalidCardIcon width={16} height={16} />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-xl sm:text-2xl font-black text-meraki-teal font-mono">
                ₹{totalCollected.toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] font-bold text-meraki-muted dark:text-zinc-400">
                {fees.filter((f) => f.status === "PAID").length} paid
              </span>
            </div>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-1 shadow-xs dark:shadow-none hover:border-rose-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 flex flex-col justify-between min-h-[96px] overflow-visible">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
                Pending Installments
              </span>
              <div className="p-2 rounded-xl bg-rose-50 text-rose-500 dark:bg-rose-950/60 dark:text-rose-400 shrink-0">
                <CopyDocumentBulkIcon width={16} height={16} fill="currentColor" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-xl sm:text-2xl font-black text-rose-500 font-mono">
                ₹{totalPending.toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] font-bold text-rose-500">
                {fees.filter((f) => f.status === "PENDING").length} pending
              </span>
            </div>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-1 shadow-xs dark:shadow-none hover:border-amber-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 flex flex-col justify-between min-h-[96px] overflow-visible">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
                Reminders Due (3-Day)
              </span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 shrink-0">
                <InfoCircleIcon width={16} height={16} fill="currentColor" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-xl sm:text-2xl font-black text-amber-500 font-mono">
                {totalRemindersDue}
              </span>
              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 truncate">
                within 3 days of due
              </span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL", label: `All Installments (${fees.length})` },
          { key: "PAID", label: `Paid (${fees.filter((f) => f.status === "PAID").length})` },
          { key: "PENDING", label: `Pending Dues (${fees.filter((f) => f.status === "PENDING").length})` },
          { key: "REMINDERS", label: `Reminders Due (${totalRemindersDue})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filter === tab.key
                ? "bg-meraki-teal text-white shadow-xs"
                : "bg-meraki-surface dark:bg-zinc-900 text-meraki-muted dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-200/80 dark:border-zinc-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Pure CommonTableView (Zero Raw Table Code!) */}
      <CommonTableView<FeeRecord>
        columns={columns}
        data={filteredFees}
        isLoading={isLoading}
        rowKey={(item) => item.id}
        minWidth="min-w-[850px]"
        rowClassName={(f) =>
          (f as any).isReminderDue && f.status === "PENDING"
            ? "bg-amber-50/40 dark:bg-amber-950/15"
            : ""
        }
        renderMobileCard={(f) => {
          const item = f as any;
          return (
            <Card
              shadow="none"
              className={`border rounded-2xl shadow-2xs ${
                item.isReminderDue && f.status === "PENDING"
                  ? "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60"
                  : "bg-meraki-surface dark:bg-zinc-900 border-meraki-border dark:border-zinc-800"
              }`}
            >
              <CardBody className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      name={f.studentName?.charAt(0) || "S"}
                      size="sm"
                      className="w-8 h-8 text-xs bg-meraki-teal/15 text-meraki-teal font-bold shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-meraki-deep-teal dark:text-white font-heading block truncate">
                        {f.studentName}
                      </span>
                      <span className="text-[11px] text-meraki-muted font-mono block">
                        Roll {f.rollNo} • {f.month}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      f.status === "PAID"
                        ? "bg-meraki-teal/10 text-meraki-teal border border-meraki-teal/20"
                        : "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200"
                    }`}
                  >
                    {f.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-zinc-800">
                  <div>
                    <span className="text-[10px] text-meraki-muted uppercase font-bold block">Due Date</span>
                    <span className="font-mono text-meraki-text dark:text-zinc-300 font-medium">
                      {formatDateDMY(f.dueDate)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-meraki-muted uppercase font-bold block">Amount</span>
                    <span className="font-black font-mono text-base text-meraki-deep-teal dark:text-white">
                      ₹{Number(f.amountDue || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {f.status === "PENDING" ? (
                    <>
                      <Button
                        size="sm"
                        startContent={<SendFilledIcon className="w-3 h-3" />}
                        isLoading={reminderMutation.isPending}
                        className={`flex-1 rounded-xl text-xs font-bold text-white shadow-xs font-heading ${
                          item.isReminderDue
                            ? "bg-amber-600 hover:bg-amber-700"
                            : "bg-meraki-lavender hover:bg-meraki-lavender-hover"
                        }`}
                        onPress={() => handleSendReminder(f)}
                      >
                        {item.isReminderDue ? "3-Day Alert" : "Reminder"}
                      </Button>
                      <Button
                        size="sm"
                        startContent={<InvalidCardIcon className="w-3.5 h-3.5" />}
                        className="flex-1 rounded-xl text-xs font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-xs font-heading"
                        onPress={() => startCollectPayment(f)}
                      >
                        Collect
                      </Button>
                    </>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[11px] font-bold font-mono text-meraki-muted px-2 py-0.5 bg-slate-100 dark:bg-zinc-800 rounded">
                        {f.paymentMode || "UPI"} • Paid
                      </span>
                      <Button
                        size="sm"
                        variant="light"
                        startContent={<ForwardIcon className="w-3.5 h-3.5" />}
                        className="rounded-xl text-xs font-semibold text-meraki-teal hover:bg-meraki-teal/10 font-heading"
                        onPress={() => toast.success(`Receipt downloaded for ${f.studentName}`)}
                      >
                        Download Slip
                      </Button>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          );
        }}
        emptyContent={
          <div className="p-10 text-center space-y-2">
            <CopyDocumentBulkIcon className="w-10 h-10 text-meraki-muted mx-auto opacity-40" />
            <h3 className="font-bold text-sm text-meraki-deep-teal dark:text-white font-heading">
              No Fee Installments Found
            </h3>
            <p className="text-xs text-meraki-muted max-w-sm mx-auto">
              {fees.length === 0
                ? "No fee installment records in database."
                : "No fee records match the selected filter."}
            </p>
          </div>
        }
      />

      {/* Record Payment Modal with Zod Validation */}
      <Modal
        isOpen={isPaymentOpen}
        onOpenChange={onPaymentOpenChange}
        placement="center"
        size="md"
        classNames={{
          wrapper: "p-4 sm:p-6",
          base: "rounded-2xl border border-meraki-border bg-meraki-surface dark:bg-zinc-900 mx-auto my-auto max-h-[85vh]",
          header: "border-b border-meraki-border dark:border-zinc-800 pb-3",
          footer: "border-t border-meraki-border dark:border-zinc-800 pt-3",
        }}
      >
        <ModalContent>
          <ModalHeader className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <InvalidCardIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
                Record Installment Payment
              </h2>
              <p className="text-xs text-meraki-muted font-normal">
                {paymentForm.studentName} • {paymentForm.month}
              </p>
            </div>
          </ModalHeader>

          <ModalBody className="gap-4 py-4">
            <CommonInput
              label="Amount Received (₹)"
              type="number"
              required
              value={paymentForm.amount}
              onValueChange={(val) => setPaymentForm({ ...paymentForm, amount: val })}
              placeholder="e.g. 1800"
              error={formErrors.amountPaid}
            />

            <CommonSelect
              label="Payment Mode"
              required
              value={paymentForm.mode}
              onValueChange={(val) => setPaymentForm({ ...paymentForm, mode: val as "UPI" | "CASH" })}
              options={[
                { value: "UPI", label: "UPI Transfer / QR Code" },
                { value: "CASH", label: "Cash Receipt" },
              ]}
              error={formErrors.paymentMode}
            />

            <CommonInput
              label="Transaction / Reference ID (Optional)"
              placeholder="e.g. UPI-99882244"
              value={paymentForm.transactionId}
              onValueChange={(val) => setPaymentForm({ ...paymentForm, transactionId: val })}
            />
          </ModalBody>

          <ModalFooter className="flex items-center justify-between sm:justify-end gap-2">
            <Button
              variant="light"
              size="sm"
              onPress={closePaymentModal}
              className="rounded-xl font-semibold text-meraki-muted"
            >
              Cancel
            </Button>
            <Button
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs h-9 px-5 font-heading"
              size="sm"
              isLoading={collectMutation.isPending}
              onPress={handleConfirmPayment}
              startContent={!collectMutation.isPending && <CheckIcon width={15} height={15} />}
            >
              Confirm Payment
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
