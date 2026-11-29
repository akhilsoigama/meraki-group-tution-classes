import React, { useState } from "react";
import {
  Card,
  CardBody,
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Skeleton,
} from "@heroui/react";
import { CreditCard, Download, CheckCircle2, Printer, ShieldCheck, FileText } from "lucide-react";
import { getSession } from "../../../lib/auth";
import { useStudentFeesQuery } from "./fees.queries";
import { CommonTableView } from "../../../components/common/CommonTableView";
import { TableColumn, formatDateDMY } from "@meraki/shared";

interface FeeReceipt {
  id: string | number;
  receiptNo: string;
  month: string;
  amount: number;
  paymentDate: string;
  paymentMode: "UPI" | "CASH" | "NET_BANKING" | string;
  transactionId?: string;
  status: "PAID" | "PENDING" | "OVERDUE";
}

const fallbackReceipts: FeeReceipt[] = [
  {
    id: "1",
    receiptNo: "REC-2026-1101",
    month: "November 2026",
    amount: 2500,
    paymentDate: "2026-11-04",
    paymentMode: "UPI",
    transactionId: "UPI/631298471209/PAY",
    status: "PAID",
  },
  {
    id: "2",
    receiptNo: "REC-2026-1001",
    month: "October 2026",
    amount: 2500,
    paymentDate: "2026-10-03",
    paymentMode: "UPI",
    transactionId: "UPI/628901238491/PAY",
    status: "PAID",
  },
  {
    id: "3",
    receiptNo: "REC-2026-0901",
    month: "September 2026",
    amount: 2500,
    paymentDate: "2026-09-02",
    paymentMode: "CASH",
    status: "PAID",
  },
];

export default function StudentFeesPage() {
  const { user } = getSession();
  const studentName = user?.name || "Student";
  const studentRoll = user?.rollNo || "101";
  const studentClass = user?.className || "10th";
  const studentBatch = user?.batch || "Batch A";

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeReceipt, setActiveReceipt] = useState<FeeReceipt | null>(null);

  const { data: dbFees = [], isLoading } = useStudentFeesQuery(user?.id);

  // Map db fees or fallback
  const receipts: FeeReceipt[] =
    dbFees && dbFees.length > 0
      ? dbFees.map((f: any, idx: number) => ({
          id: f.id || idx + 1,
          receiptNo: f.receiptNo || `REC-${f.month || "2026"}-${String(f.id || idx + 1).padStart(4, "0")}`,
          month: f.month || "Current Month",
          amount: Number(f.amount) || 0,
          paymentDate: f.paidDate || f.paymentDate || f.createdAt?.slice(0, 10) || "Recent",
          paymentMode: f.paymentMode || "UPI",
          transactionId: f.transactionRef || f.transactionId || undefined,
          status: f.status || "PAID",
        }))
      : fallbackReceipts;

  const totalPaid = receipts
    .filter((r) => r.status === "PAID")
    .reduce((sum, r) => sum + r.amount, 0);

  const handleOpenReceipt = (receipt: FeeReceipt) => {
    setActiveReceipt(receipt);
    onOpen();
  };

  const handlePrint = () => {
    window.print();
  };

  const columns: TableColumn<FeeReceipt>[] = [
    {
      key: "receiptNo",
      label: "Receipt / Month",
      render: (item) => (
        <div>
          <span className="font-bold text-meraki-deep-teal dark:text-white block font-heading">
            {item.month}
          </span>
          <span className="text-[11px] text-meraki-muted font-mono">
            #{item.receiptNo}
          </span>
        </div>
      ),
    },
    {
      key: "paymentDate",
      label: "Payment Date",
      render: (item) => (
        <span className="text-xs text-meraki-muted font-mono">{formatDateDMY(item.paymentDate)}</span>
      ),
    },
    {
      key: "paymentMode",
      label: "Mode",
      render: (item) => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-meraki-muted border border-meraki-border">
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
          ₹{item.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      render: (item) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            item.status === "PAID"
              ? "bg-meraki-teal/10 text-meraki-teal"
              : "bg-amber-50 text-amber-700 border border-amber-200"
          }`}
        >
          {item.status}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Receipt Slip",
      align: "center",
      render: (item) => (
        <Button
          size="sm"
          variant="flat"
          startContent={<Download className="w-3.5 h-3.5" />}
          className="rounded-xl font-bold text-meraki-teal hover:bg-meraki-teal/10 text-xs font-heading"
          onPress={() => handleOpenReceipt(item)}
        >
          Slip
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-meraki-border dark:border-zinc-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight flex items-center gap-2.5 font-heading">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            Fee Status & Official Receipts
          </h1>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Review your tuition fee installments, payment dates, and download official fee slips.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-meraki-soft-lavender border border-purple-200/60 text-meraki-lavender text-xs font-bold shrink-0 font-heading">
          <CheckCircle2 className="w-4 h-4 text-meraki-lavender" />
          <span>All Dues Cleared (Nov 2026)</span>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border shadow-2xs">
          <CardBody className="p-5">
            <span className="text-xs font-semibold text-meraki-muted">Total Fees Paid (Session)</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-meraki-teal font-mono">
                {isLoading ? <Skeleton className="h-8 w-24 rounded-lg" /> : `₹${totalPaid.toLocaleString()}`}
              </span>
              <span className="text-xs text-meraki-muted font-medium">
                {receipts.length} installments
              </span>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border shadow-2xs">
          <CardBody className="p-5">
            <span className="text-xs font-semibold text-meraki-muted">Current Pending Dues</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-meraki-deep-teal dark:text-white font-mono">
                ₹0
              </span>
              <span className="text-xs text-meraki-lavender font-bold">No outstanding</span>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border shadow-2xs">
          <CardBody className="p-5">
            <span className="text-xs font-semibold text-meraki-muted">Next Upcoming Due</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-lg font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading">
                05 Dec 2026
              </span>
              <span className="text-xs text-meraki-muted font-mono">₹2,500</span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Reusable Data View Table - Mobile Cards + Desktop Table */}
      <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-meraki-border dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading flex items-center gap-2">
            <FileText className="w-4 h-4 text-meraki-teal" />
            Tuition Payment History
          </h2>
          <span className="text-xs text-meraki-muted font-mono">{receipts.length} Records</span>
        </div>

        {/* Mobile View: Clean Touch Cards */}
        <div className="divide-y divide-meraki-border dark:divide-zinc-800 sm:hidden">
          {receipts.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-zinc-800/40">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-meraki-deep-teal dark:text-white font-heading">
                    {item.month}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60">
                    {item.paymentMode}
                  </span>
                </div>
                <div className="text-[11px] text-meraki-muted font-mono flex items-center gap-2">
                  <span>₹{item.amount.toLocaleString()}</span>
                  <span>•</span>
                  <span>{formatDateDMY(item.paymentDate)}</span>
                </div>
              </div>
              <Button
                size="sm"
                variant="flat"
                startContent={<Download className="w-3.5 h-3.5" />}
                className="rounded-xl font-bold text-meraki-teal hover:bg-meraki-teal/10 text-xs font-heading shrink-0 h-8"
                onPress={() => handleOpenReceipt(item)}
              >
                Slip
              </Button>
            </div>
          ))}
        </div>

        {/* Desktop View: CommonTableView */}
        <div className="hidden sm:block">
          <CommonTableView
            columns={columns}
            data={receipts}
            keyExtractor={(item) => String(item.id)}
            emptyMessage="No fee records found for this student account."
          />
        </div>
      </div>

      {/* Printable Receipt Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg" scrollBehavior="inside" className="rounded-2xl">
        <ModalContent className="bg-meraki-surface dark:bg-zinc-900 p-2 border border-meraki-border">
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
                  Receipt No: {activeReceipt.receiptNo} • Date: {formatDateDMY(activeReceipt.paymentDate)}
                </p>
              </ModalHeader>

              <ModalBody className="space-y-4">
                <div className="p-4 bg-meraki-bg dark:bg-zinc-800/50 rounded-xl space-y-2 text-xs border border-meraki-border">
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Student Name:</span>
                    <strong className="text-meraki-deep-teal dark:text-white font-heading">{studentName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Roll No & Class:</span>
                    <strong className="text-meraki-text dark:text-white">
                      #{studentRoll} • Class {studentClass} ({studentBatch})
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Fee Particulars:</span>
                    <strong className="text-meraki-text dark:text-white">{activeReceipt.month} Fee</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-meraki-muted">Payment Mode:</span>
                    <strong className="text-meraki-text dark:text-white">{activeReceipt.paymentMode}</strong>
                  </div>
                  {activeReceipt.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-meraki-muted">Transaction Ref:</span>
                      <strong className="text-meraki-text dark:text-white font-mono">{activeReceipt.transactionId}</strong>
                    </div>
                  )}
                  <div className="pt-2 border-t border-meraki-border dark:border-zinc-700 flex justify-between text-sm">
                    <span className="font-bold text-meraki-deep-teal dark:text-white font-heading">Total Amount Paid:</span>
                    <strong className="font-black text-meraki-teal font-mono">
                      ₹{activeReceipt.amount.toLocaleString()}.00
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-meraki-muted justify-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-meraki-teal" />
                  <span>Computer generated electronic payment receipt. No physical signature required.</span>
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
