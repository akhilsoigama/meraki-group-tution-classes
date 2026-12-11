import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  Card,
  CardBody,
  Button,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Skeleton,
} from "@heroui/react";
import {
  HeroScaleIcon as CreditCard,
  HeroFileTextIcon as FileText,
  HeroCheckCircleIcon as CheckCircle2,
  HeroShieldIcon as ShieldCheck,
  HeroPrinterIcon as Printer,
  HeroWarningIcon as AlertTriangle,
  HeroClockIcon as Clock,
  HeroGridIcon as QrCode,
  HeroCopyIcon as Copy,
  HeroCheckIcon as Check,
  HeroLinkIcon as ExternalLink,
} from "../../../components/common/HeroIcons";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { getSession } from "../../../lib/auth";
import {
  useStudentFeesQuery,
  usePaymentQrConfigQuery,
  useSubmitStudentPaymentMutation,
} from "./fees.queries";
import {
  CommonInput,
  CommonPagination,
  usePagination,
} from "../../../components/common";
import { CommonTableView } from "../../../components/common/CommonTableView";
import { TableColumn, formatDateDMY } from "@meraki/shared";

interface MappedFeeRow {
  id: string | number;
  receiptNo: string;
  month: string;
  amount: number;
  amountDue: number;
  dueDate?: string | null;
  paymentDate?: string | null;
  paymentMode: string;
  transactionId?: string | null;
  status: string;
  isReminderDue: boolean;
  daysRemaining: number | null;
  reminderCount: number;
}

export default function StudentFeesPage() {
  const { user } = getSession();
  const studentName = user?.name || "Student";
  const studentRoll = user?.rollNo || "—";
  const studentClass = user?.className || "";
  const studentBatch = user?.batch || "Regular Batch";

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeReceipt, setActiveReceipt] = useState<MappedFeeRow | null>(null);

  const {
    isOpen: isPayOpen,
    onOpen: onPayOpen,
    onClose: onPayClose,
  } = useDisclosure();
  const [payTarget, setPayTarget] = useState<MappedFeeRow | null>(null);
  const [utrInput, setUtrInput] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const { data: dbFees = [], isLoading } = useStudentFeesQuery(user?.id);
  const { data: qrConfig } = usePaymentQrConfigQuery();
  const submitPayMutation = useSubmitStudentPaymentMutation();

  const upiId = qrConfig?.upiId || "merakituition@upi";
  const payeeName = qrConfig?.payeeName || "Meraki Group Tuition Classes";

  const receipts: MappedFeeRow[] = useMemo(() => {
    return (dbFees || []).map((f: any, idx: number) => {
      const amountDue = Number(f.amountDue ?? f.amount ?? 0);
      const amountPaid = Number(f.amountPaid ?? (f.status === "PAID" ? amountDue : 0));
      return {
        id: f.id ?? idx + 1,
        receiptNo:
          f.receiptNo ||
          `REC-${String(f.id ?? idx + 1).padStart(4, "0")}`,
        month: f.month || "Installment",
        amount: f.status === "PAID" ? amountPaid : amountDue,
        amountDue,
        dueDate: f.dueDate || null,
        paymentDate: f.paidDate || f.paymentDate || null,
        paymentMode: f.paymentMode || "—",
        transactionId: f.transactionRef || f.transactionId || null,
        status: String(f.status || "PENDING").toUpperCase(),
        isReminderDue: Boolean(f.isReminderDue),
        daysRemaining: typeof f.daysRemaining === "number" ? f.daysRemaining : null,
        reminderCount: Number(f.reminderCount || 0),
      };
    });
  }, [dbFees]);

  const totalPaid = useMemo(
    () =>
      receipts
        .filter((r) => r.status === "PAID")
        .reduce((sum, r) => sum + r.amount, 0),
    [receipts]
  );

  const pendingList = useMemo(
    () => receipts.filter((r) => r.status !== "PAID"),
    [receipts]
  );

  const totalPending = useMemo(
    () => pendingList.reduce((sum, r) => sum + r.amountDue, 0),
    [pendingList]
  );

  const dueReminders = useMemo(
    () =>
      pendingList.filter((r) =>
        typeof r.daysRemaining === "number"
          ? r.daysRemaining <= 3 && r.daysRemaining >= -2
          : r.isReminderDue
      ),
    [pendingList]
  );

  const nextUpcoming = pendingList[0] || null;

  const {
    page,
    setPage,
    totalPages,
    pageSize,
    totalItems,
    paginatedItems: paginatedReceipts,
  } = usePagination(receipts, 8);

  const handleOpenReceipt = useCallback(
    (receipt: MappedFeeRow) => {
      setActiveReceipt(receipt);
      onOpen();
    },
    [onOpen]
  );

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleOpenPayModal = useCallback(
    (item: MappedFeeRow) => {
      setPayTarget(item);
      setUtrInput("");
      setCopiedUpi(false);
      onPayOpen();
    },
    [onPayOpen]
  );

  const upiUri = useMemo(() => {
    if (!payTarget) return "";
    const amt = Number(payTarget.amountDue || payTarget.amount || 0).toFixed(2);
    const note = `Meraki ${payTarget.month} Fee (${studentRoll})`;
    return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      payeeName
    )}&am=${amt}&cu=INR&tn=${encodeURIComponent(note)}`;
  }, [payTarget, upiId, payeeName, studentRoll]);

  const handleCopyUpi = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopiedUpi(true);
      toast.success("UPI ID copied!");
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      toast.error("Unable to copy UPI ID");
    }
  }, [upiId]);

  const handleConfirmQrPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const cleanUtr = utrInput.trim();
    if (cleanUtr.length < 6 || !/^[A-Za-z0-9\-_]+$/.test(cleanUtr)) {
      toast.error("Please enter a valid 6+ character UPI Transaction / UTR ID.");
      return;
    }

    try {
      await submitPayMutation.mutateAsync({
        feeId: Number(payTarget.id),
        transactionId: cleanUtr,
      });
      toast.success(`Payment successful! ${payTarget.month} status marked as Fee Paid.`);
      onPayClose();
      setPayTarget(null);
      setUtrInput("");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to confirm payment. Please try again.";
      toast.error(msg);
    }
  };

  const columns: TableColumn<MappedFeeRow>[] = useMemo(() => [
    {
      key: "receiptNo",
      label: "Installment / Receipt",
      render: (item) => (
        <div>
          <span className="font-bold text-meraki-deep-teal dark:text-white block font-heading">
            {item.month}
          </span>
          <span className="text-[11px] text-meraki-muted dark:text-zinc-400 font-mono">
            {item.receiptNo}
          </span>
        </div>
      ),
    },
    {
      key: "dueDate",
      label: "Due / Paid Date",
      render: (item) => (
        <div className="space-y-0.5 font-mono text-xs">
          <span className="text-meraki-muted dark:text-zinc-300 block">
            {item.status === "PAID"
              ? formatDateDMY(item.paymentDate)
              : formatDateDMY(item.dueDate)}
          </span>
          {item.isReminderDue && item.status !== "PAID" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300">
              <Clock className="w-3 h-3" />
              {item.daysRemaining !== null && item.daysRemaining < 0
                ? `Overdue ${Math.abs(item.daysRemaining)}d`
                : item.daysRemaining === 0
                  ? "Due Today"
                  : `Due in ${item.daysRemaining ?? 0}d`}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "paymentMode",
      label: "Mode",
      render: (item) => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-meraki-muted dark:text-zinc-300">
          {item.paymentMode}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      align: "right",
      render: (item) => (
        <span className="text-sm font-black text-meraki-deep-teal dark:text-white font-mono">
          ₹{item.amount.toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      render: (item) => (
        <Chip
          size="sm"
          variant="flat"
          color={
            item.status === "PAID"
              ? "success"
              : item.isReminderDue
                ? "danger"
                : "warning"
          }
          className="text-[10px] font-bold"
        >
          {item.status === "PAID" ? "Fee Paid" : item.status}
        </Chip>
      ),
    },
    {
      key: "actions",
      label: "Pay / Slip",
      align: "center",
      render: (item) =>
        item.status === "PAID" ? (
          <Button
            size="sm"
            variant="flat"
            startContent={<FileText className="w-3.5 h-3.5" />}
            className="rounded-xl font-bold text-meraki-teal hover:bg-meraki-teal/10 text-xs font-heading"
            onPress={() => handleOpenReceipt(item)}
          >
            Slip
          </Button>
        ) : (
          <Button
            size="sm"
            startContent={<QrCode className="w-3.5 h-3.5" />}
            className="rounded-xl font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white text-xs font-heading shadow-2xs"
            onPress={() => handleOpenPayModal(item)}
          >
            Pay QR
          </Button>
        ),
    },
  ], [handleOpenReceipt, handleOpenPayModal]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Fee Status &amp; Official Receipts
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Review your tuition fee installments, due reminders, and official payment slips.
            </p>
          </div>
        </div>

        <Chip
          variant="flat"
          color={pendingList.length === 0 ? "success" : "warning"}
          startContent={
            pendingList.length === 0 ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )
          }
          className="font-bold text-xs px-2 self-start sm:self-auto"
        >
          {pendingList.length === 0
            ? "All Recorded Dues Cleared"
            : `${pendingList.length} Pending Installment${pendingList.length > 1 ? "s" : ""}`}
        </Chip>
      </div>

      {/* Automatic Daily 3-Day Due Alert Banner */}
      {dueReminders.length > 0 && (
        <Card
          shadow="sm"
          className="bg-amber-50 dark:bg-amber-950/30 border-none rounded-2xl"
        >
          <CardBody className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200 font-heading">
                  Daily Fee Payment Reminder ({dueReminders.length} Due)
                </p>
                <div className="space-y-0.5 text-xs text-amber-800 dark:text-amber-300">
                  {dueReminders.map((rem) => {
                    const msg =
                      rem.daysRemaining !== null && rem.daysRemaining < 0
                        ? `Overdue by ${Math.abs(rem.daysRemaining)} day(s)`
                        : rem.daysRemaining === 0
                          ? "Due Today"
                          : `Due in ${rem.daysRemaining ?? 0} day(s)`;
                    return (
                      <p key={rem.id}>
                        <strong>{rem.month}</strong>: ₹{rem.amountDue.toLocaleString("en-IN")} —{" "}
                        <span className="font-semibold">{msg}</span> (Due Date:{" "}
                        {formatDateDMY(rem.dueDate)})
                      </p>
                    );
                  })}
                  <p className="text-[11px] opacity-85 pt-0.5">
                    Daily reminders appear from 3 days before due date up to 2 days after due date until paid.
                  </p>
                </div>
              </div>
            </div>
            {nextUpcoming && (
              <Button
                size="sm"
                startContent={<QrCode className="w-3.5 h-3.5" />}
                className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shrink-0 self-start sm:self-center shadow-xs font-heading"
                onPress={() => handleOpenPayModal(nextUpcoming)}
              >
                Pay via QR (₹{nextUpcoming.amountDue.toLocaleString("en-IN")})
              </Button>
            )}
          </CardBody>
        </Card>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <Card
          shadow="sm"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border-none"
        >
          <CardBody className="p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Total Fees Paid
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-xl sm:text-2xl font-black text-meraki-teal font-mono">
                {isLoading ? (
                  <Skeleton className="h-8 w-24 rounded-lg" />
                ) : (
                  `₹${totalPaid.toLocaleString("en-IN")}`
                )}
              </span>
              <span className="text-[11px] text-meraki-muted dark:text-zinc-400 font-medium">
                {receipts.filter((r) => r.status === "PAID").length} paid
              </span>
            </div>
          </CardBody>
        </Card>

        <Card
          shadow="sm"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border-none"
        >
          <CardBody className="p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Current Pending Dues
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span
                className={`text-xl sm:text-2xl font-black font-mono ${
                  totalPending > 0
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-meraki-deep-teal dark:text-white"
                }`}
              >
                {isLoading ? (
                  <Skeleton className="h-8 w-20 rounded-lg" />
                ) : (
                  `₹${totalPending.toLocaleString("en-IN")}`
                )}
              </span>
              <span className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold">
                {pendingList.length > 0 ? `${pendingList.length} pending` : "No outstanding"}
              </span>
            </div>
          </CardBody>
        </Card>

        <Card
          shadow="sm"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border-none"
        >
          <CardBody className="p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Next Upcoming Due
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-base sm:text-lg font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading">
                {nextUpcoming ? formatDateDMY(nextUpcoming.dueDate) : "No Dues"}
              </span>
              {nextUpcoming && (
                <span className="text-xs text-meraki-muted font-mono">
                  ₹{nextUpcoming.amountDue.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Reusable Data View Table */}
      <Card
        shadow="sm"
        className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border-none overflow-hidden"
      >
        <div className="p-4 border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading flex items-center gap-2">
            <FileText className="w-4 h-4 text-meraki-teal" />
            Tuition Fee History
          </h2>
          <span className="text-xs text-meraki-muted font-mono">{receipts.length} Records</span>
        </div>

        <CommonTableView
          columns={columns}
          data={paginatedReceipts}
          isLoading={isLoading}
          keyExtractor={(item) => String(item.id)}
          emptyMessage="No fee records found for your student account yet."
          renderMobileCard={(item) => (
            <Card
              shadow="sm"
              className="bg-slate-50/70 dark:bg-zinc-800/50 border-none rounded-xl"
            >
              <CardBody className="p-3.5 flex flex-row items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-meraki-deep-teal dark:text-white font-heading">
                      {item.month}
                    </span>
                    <Chip
                      size="sm"
                      variant="flat"
                      color={item.status === "PAID" ? "success" : "warning"}
                      className="text-[10px] font-bold h-5"
                    >
                      {item.status === "PAID" ? "Fee Paid" : item.status}
                    </Chip>
                  </div>
                  <div className="text-[11px] text-meraki-muted font-mono flex items-center gap-2">
                    <span>₹{item.amount.toLocaleString("en-IN")}</span>
                    <span>•</span>
                    <span>
                      {item.status === "PAID"
                        ? formatDateDMY(item.paymentDate)
                        : formatDateDMY(item.dueDate)}
                    </span>
                  </div>
                </div>
                {item.status === "PAID" ? (
                  <Button
                    size="sm"
                    variant="flat"
                    startContent={<FileText className="w-3.5 h-3.5" />}
                    className="rounded-xl font-bold text-meraki-teal hover:bg-meraki-teal/10 text-xs font-heading shrink-0 h-8"
                    onPress={() => handleOpenReceipt(item)}
                  >
                    Slip
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    startContent={<QrCode className="w-3.5 h-3.5" />}
                    className="rounded-xl font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white text-xs font-heading shrink-0 h-8 shadow-2xs"
                    onPress={() => handleOpenPayModal(item)}
                  >
                    Pay QR
                  </Button>
                )}
              </CardBody>
            </Card>
          )}
        />
      </Card>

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

      {/* UPI QR Code Payment Modal */}
      <Modal
        isOpen={isPayOpen}
        onClose={onPayClose}
        size="md"
        placement="center"
        scrollBehavior="inside"
        classNames={{
          wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
          base: "rounded-2xl mx-auto my-auto max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] overflow-hidden flex flex-col min-h-0",
          header:
            "shrink-0 border-b border-meraki-border dark:border-zinc-800 pb-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
          body: "flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 touch-auto p-4 sm:p-5",
          footer:
            "shrink-0 border-t border-meraki-border dark:border-zinc-800 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs z-20",
        }}
      >
        <ModalContent className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
          {payTarget && (
            <form onSubmit={handleConfirmQrPayment} className="flex flex-col min-h-0">
              <ModalHeader className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-meraki-teal/15 text-meraki-teal flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
                    Scan &amp; Pay Tuition Fee
                  </h2>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal">
                    {payTarget.month} • Due {formatDateDMY(payTarget.dueDate)}
                  </p>
                </div>
              </ModalHeader>

              <ModalBody>
                <div className="rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/70 dark:border-zinc-700/60 p-4 flex flex-col items-center text-center space-y-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400">
                      Amount Payable
                    </span>
                    <p className="text-2xl font-black font-mono text-meraki-deep-teal dark:text-white">
                      ₹{Number(payTarget.amountDue || 0).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Crisp White Backing for Reliable UPI QR Scanning in Light/Dark Mode */}
                  <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
                    <QRCodeSVG
                      value={upiUri}
                      size={180}
                      level="M"
                      includeMargin={false}
                    />
                  </div>

                  <p className="text-[11px] text-meraki-muted dark:text-zinc-400 max-w-xs">
                    Scan with any UPI app (Google Pay, PhonePe, Paytm, BHIM) to pay{" "}
                    <strong className="text-meraki-deep-teal dark:text-zinc-200">
                      {payeeName}
                    </strong>
                    .
                  </p>

                  <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-700/70 text-xs">
                    <div className="text-left min-w-0">
                      <span className="text-[10px] uppercase font-bold text-meraki-muted dark:text-zinc-400 block">
                        UPI ID
                      </span>
                      <span className="font-mono font-bold text-meraki-deep-teal dark:text-white truncate block">
                        {upiId}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="flat"
                        onPress={handleCopyUpi}
                        startContent={
                          copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />
                        }
                        className="rounded-lg text-[11px] font-bold h-7 min-w-0 px-2.5"
                      >
                        {copiedUpi ? "Copied" : "Copy"}
                      </Button>
                      <a
                        href={upiUri}
                        className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-meraki-teal/10 text-meraki-teal hover:bg-meraki-teal/20 text-[11px] font-bold transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Open App
                      </a>
                    </div>
                  </div>
                </div>

                <CommonInput
                  label="UPI Transaction / UTR Reference No."
                  placeholder="Enter 12-digit UTR / Ref ID after payment"
                  required
                  value={utrInput}
                  onValueChange={setUtrInput}
                />
              </ModalBody>

              <ModalFooter className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="light"
                  onPress={onPayClose}
                  className="rounded-xl text-xs font-semibold text-meraki-muted"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  isLoading={submitPayMutation.isPending}
                  startContent={!submitPayMutation.isPending && <CheckCircle2 className="w-4 h-4" />}
                  className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs font-heading"
                >
                  I Have Paid • Confirm
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* Printable Receipt Modal */}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="lg"
        placement="center"
        scrollBehavior="inside"
        classNames={{
          wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
          base: "rounded-2xl mx-auto my-auto h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[85dvh] overflow-hidden flex flex-col min-h-0",
          header:
            "shrink-0 border-b border-meraki-border dark:border-zinc-800 pb-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
          body: "flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 touch-auto p-4 sm:p-6",
          footer:
            "shrink-0 border-t border-meraki-border dark:border-zinc-800 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs z-20",
        }}
      >
        <ModalContent className="bg-meraki-surface dark:bg-zinc-900 p-2 border-none">
          {activeReceipt && (
            <>
              <ModalHeader className="flex flex-col gap-1 text-center pb-2">
                <span className="text-[10px] uppercase tracking-widest font-bold text-meraki-teal font-heading">
                  Official Payment Voucher
                </span>
                <h2 className="text-lg font-black text-meraki-deep-teal dark:text-white font-heading">
                  MERAKI GROUP TUITION CLASSES
                </h2>
                <p className="text-xs text-meraki-muted font-normal font-mono">
                  Receipt No: {activeReceipt.receiptNo} • Date:{" "}
                  {formatDateDMY(activeReceipt.paymentDate)}
                </p>
              </ModalHeader>

              <ModalBody className="space-y-4">
                <div className="p-4 bg-meraki-bg dark:bg-zinc-800/50 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Student Name:</span>
                    <strong className="text-meraki-deep-teal dark:text-white font-heading">
                      {studentName}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Roll No &amp; Class:</span>
                    <strong className="text-meraki-text dark:text-white">
                      Roll {studentRoll}
                      {studentClass ? ` • Class ${studentClass}` : ""} ({studentBatch})
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Fee Particulars:</span>
                    <strong className="text-meraki-text dark:text-white">
                      {activeReceipt.month} Fee
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Payment Mode:</span>
                    <strong className="text-meraki-text dark:text-white">
                      {activeReceipt.paymentMode}
                    </strong>
                  </div>
                  {activeReceipt.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-meraki-muted">Transaction Ref:</span>
                      <strong className="text-meraki-text dark:text-white font-mono">
                        {activeReceipt.transactionId}
                      </strong>
                    </div>
                  )}
                  <div className="pt-2 border-t border-meraki-border dark:border-zinc-700 flex justify-between text-sm">
                    <span className="font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Total Amount Paid:
                    </span>
                    <strong className="font-black text-meraki-teal font-mono">
                      ₹{activeReceipt.amount.toLocaleString("en-IN")}.00
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-meraki-muted justify-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-meraki-teal" />
                  <span>
                    Computer generated electronic payment receipt. No physical signature required.
                  </span>
                </div>
              </ModalBody>

              <ModalFooter>
                <Button variant="light" onPress={onClose} className="rounded-xl text-xs font-semibold">
                  Close
                </Button>
                <Button
                  startContent={<Printer className="w-4 h-4" />}
                  className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs font-heading"
                  onPress={handlePrint}
                >
                  Print Slip
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
