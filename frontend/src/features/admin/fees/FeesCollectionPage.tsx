import React, { useState, useMemo, useCallback } from "react";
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
  HeroScaleIcon as CreditCard,
  HeroFileTextIcon as FileText,
  HeroAlertCircleIcon as AlertCircle,
  HeroCheckIcon as Check,
  HeroBellIcon as BellRing,
} from "../../../components/common/HeroIcons";
import { toast } from "sonner";
import { FeeRecord } from "@meraki/shared";
import {
  useFeesQuery,
  useCollectFeeMutation,
  useTriggerDailyRemindersMutation,
} from "./fees.queries";
import { feePaymentSchema } from "./fees.schema";
import {
  CommonInput,
  CommonSelect,
  CommonTableView,
  TableColumnConfig,
  SEOHead,
  CommonPagination,
  usePagination,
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

  // Feature-based TanStack Query (auto-refreshes every 30s to surface student QR payments)
  const { data: fees = [], isLoading } = useFeesQuery(undefined, {
    refetchInterval: 30000,
  });
  const collectMutation = useCollectFeeMutation();
  const triggerDailyMutation = useTriggerDailyRemindersMutation();

  const handleRunDailyAutoReminders = useCallback(async () => {
    try {
      const res = await triggerDailyMutation.mutateAsync();
      toast.success(
        res.remindersProcessed > 0
          ? `Sent ${res.remindersProcessed} fee reminder${res.remindersProcessed === 1 ? "" : "s"}.`
          : "No fee reminders due today."
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to run daily reminders");
    }
  }, [triggerDailyMutation]);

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

  const {
    page,
    setPage,
    totalPages,
    pageSize,
    totalItems,
    paginatedItems: paginatedFees,
  } = usePagination(filteredFees, 8, filter);

  const { totalCollected, totalPending, totalRemindersDue, paidCount, pendingCount } = useMemo(() => {
    let collected = 0;
    let pendingAmt = 0;
    let reminders = 0;
    let paid = 0;
    let pending = 0;

    for (const f of fees as FeeRecord[]) {
      if (f.status === "PAID") {
        collected += Number(f.amountPaid || f.amountDue || 0);
        paid += 1;
      } else if (f.status === "PENDING") {
        pendingAmt += Number(f.amountDue || 0);
        pending += 1;
        if ((f as any).isReminderDue) {
          reminders += 1;
        }
      }
    }

    return {
      totalCollected: collected,
      totalPending: pendingAmt,
      totalRemindersDue: reminders,
      paidCount: paid,
      pendingCount: pending,
    };
  }, [fees]);

  const filterTabs = useMemo(
    () => [
      { key: "ALL", label: `All Installments (${fees.length})` },
      { key: "PAID", label: `Paid (${paidCount})` },
      { key: "PENDING", label: `Pending Dues (${pendingCount})` },
      { key: "REMINDERS", label: `Reminders Due (${totalRemindersDue})` },
    ],
    [fees.length, paidCount, pendingCount, totalRemindersDue]
  );

  const startCollectPayment = useCallback(
    (record: FeeRecord) => {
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
    },
    [openPaymentModal]
  );

  const handleConfirmPayment = useCallback(async () => {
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
  }, [paymentForm, collectMutation, closePaymentModal]);

  // Reusable Columns Definition with Baked-in Common Styles
  const columns: TableColumnConfig<FeeRecord>[] = useMemo(() => [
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
                <AlertCircle className="w-2.5 h-2.5 shrink-0" />
                {typeof item.daysRemaining === "number" && item.daysRemaining < 0
                  ? `Overdue (${Math.abs(item.daysRemaining)}d)`
                  : item.daysRemaining === 0
                  ? "Due Today"
                  : `Due in ${item.daysRemaining ?? 0}d (Daily Alert)`}
              </span>
            )}
            {f.status === "PENDING" && Number(item.reminderCount || 0) > 0 && (
              <span className="block text-[10px] text-meraki-muted dark:text-zinc-400">
                Auto-reminded {item.reminderCount}x
                {item.lastReminderSentDate ? ` · Last: ${formatDateDMY(item.lastReminderSentDate)}` : ""}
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
          {f.status === "PAID" ? "Fee Paid" : f.status}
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
        return (
          <div className="flex items-center justify-end gap-1.5">
            {f.status === "PENDING" ? (
              <Button
                size="sm"
                startContent={<CreditCard className="w-3 h-3" />}
                className="rounded-xl text-[11px] font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-xs font-heading"
                onPress={() => startCollectPayment(f)}
              >
                Collect
              </Button>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="text-right">
                  <span className="text-[10px] font-bold font-mono text-meraki-teal dark:text-teal-300 px-2 py-0.5 bg-meraki-teal/10 rounded block">
                    {f.paymentMode || "UPI"} • Paid
                  </span>
                  {f.transactionId && (
                    <span className="text-[9px] font-mono text-meraki-muted dark:text-zinc-400 block mt-0.5">
                      Ref: {f.transactionId}
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="light"
                  startContent={<FileText className="w-3 h-3" />}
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
  ], [startCollectPayment]);

  return (
    <div className="space-y-6">
      <SEOHead
        title="Fees Collection & Plans"
        description="Track monthly and bi-monthly fee installments, dues, and UPI QR fee payments."
      />

      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Fees Collection & 6-Month Plans
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Track monthly/bi-monthly installments &amp; automatic daily 3-day due reminders.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="flat"
          isLoading={triggerDailyMutation.isPending}
          onPress={handleRunDailyAutoReminders}
          startContent={!triggerDailyMutation.isPending ? <BellRing className="w-3.5 h-3.5" /> : undefined}
          className="bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-bold text-xs rounded-xl self-start sm:self-auto"
        >
          Run Daily Reminders
        </Button>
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
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-xl sm:text-2xl font-black text-meraki-teal font-mono">
                ₹{totalCollected.toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] font-bold text-meraki-muted dark:text-zinc-400">
                {paidCount} paid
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
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-xl sm:text-2xl font-black text-rose-500 font-mono">
                ₹{totalPending.toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] font-bold text-rose-500">
                {pendingCount} pending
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
                <AlertCircle className="w-4 h-4" />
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
        {filterTabs.map((tab) => (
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
        data={paginatedFees}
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
                    {f.status === "PAID" ? "Fee Paid" : f.status}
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
                    <Button
                      size="sm"
                      startContent={<CreditCard className="w-3.5 h-3.5" />}
                      className="w-full rounded-xl text-xs font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-xs font-heading"
                      onPress={() => startCollectPayment(f)}
                    >
                      Collect Fee
                    </Button>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <div>
                        <span className="text-[11px] font-bold font-mono text-meraki-teal dark:text-teal-300 px-2 py-0.5 bg-meraki-teal/10 rounded">
                          {f.paymentMode || "UPI"} • Paid
                        </span>
                        {f.transactionId && (
                          <span className="text-[10px] font-mono text-meraki-muted dark:text-zinc-400 block mt-0.5">
                            Ref: {f.transactionId}
                          </span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="light"
                        startContent={<FileText className="w-3.5 h-3.5" />}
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
            <FileText className="w-10 h-10 text-meraki-muted mx-auto opacity-40" />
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

      {!isLoading && (
        <CommonPagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          itemLabel="installments"
          onPageChange={setPage}
          alwaysShow
        />
      )}

      {/* Record Payment Modal with Zod Validation */}
      <Modal
        isOpen={isPaymentOpen}
        onOpenChange={onPaymentOpenChange}
        placement="center"
        size="md"
        scrollBehavior="inside"
        classNames={{
          wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
          base: "rounded-2xl border border-meraki-border bg-meraki-surface dark:bg-zinc-900 mx-auto my-auto h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[85dvh] overflow-hidden flex flex-col min-h-0",
          header: "shrink-0 border-b border-meraki-border dark:border-zinc-800 pb-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
          body: "flex-1 min-h-0 overflow-y-auto overscroll-contain gap-4 py-4 touch-auto",
          footer: "shrink-0 border-t border-meraki-border dark:border-zinc-800 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs z-20",
          closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs active:scale-95",
        }}
      >
        <ModalContent>
          <ModalHeader className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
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
              startContent={!collectMutation.isPending && <Check className="w-3.5 h-3.5" />}
            >
              Confirm Payment
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
