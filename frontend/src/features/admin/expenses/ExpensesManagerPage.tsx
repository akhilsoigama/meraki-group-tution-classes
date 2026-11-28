import React, { useMemo } from "react";
import { Card, CardBody, Button, useDisclosure, Chip } from "@heroui/react";
import { ReceiptText, Plus, TrendingDown, FileText, Building2 } from "lucide-react";
import { CommonTableView } from "../../../components/common";
import { TableColumn, formatDateDMY } from "@meraki/shared";
import { useExpensesQuery } from "./expenses.queries";
import { ExpenseItem } from "./expenses.api";
import { AddExpenseModal } from "./components";

export default function ExpensesManagerPage() {
  const { data: dbExpenses = [], isLoading } = useExpensesQuery();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const expenses: ExpenseItem[] = useMemo(() => {
    return Array.isArray(dbExpenses) ? dbExpenses : [];
  }, [dbExpenses]);

  const totalExpense = useMemo(() => {
    return expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [expenses]);

  const rentAndPower = useMemo(() => {
    return expenses
      .filter((e) => e.category === "RENT" || e.category === "ELECTRICITY")
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [expenses]);

  const printingXerox = useMemo(() => {
    return expenses
      .filter((e) => e.category === "PRINTING_XEROX")
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [expenses]);

  const columns: TableColumn<ExpenseItem>[] = [
    {
      key: "title",
      label: "Title & Expense Item",
      render: (item) => (
        <div className="py-0.5">
          <span className="font-bold text-meraki-deep-teal dark:text-white font-heading block">
            {item.title}
          </span>
          {item.vendorName && (
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1 mt-0.5">
              <Building2 className="w-3 h-3 text-meraki-teal shrink-0" />
              Payee: {item.vendorName}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (item) => (
        <Chip size="sm" variant="flat" color="default" className="text-[10px] font-bold">
          {String(item.category || "GENERAL").replace("_", " ")}
        </Chip>
      ),
    },
    {
      key: "mode",
      label: "Payment Mode",
      render: (item) => (
        <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">
          {item.paymentMode || "UPI"}
        </span>
      ),
    },
    {
      key: "date",
      label: "Payment Date",
      render: (item) => (
        <span className="text-meraki-muted font-mono text-xs">
          {formatDateDMY(item.expenseDate || item.date)}
        </span>
      ),
    },
    {
      key: "receipt",
      label: "Receipt / Bill",
      render: (item) =>
        item.receiptUrl ? (
          <a
            href={item.receiptUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-meraki-teal hover:underline"
          >
            <FileText className="w-3.5 h-3.5" /> View Slip
          </a>
        ) : (
          <span className="text-zinc-400 font-mono text-xs">—</span>
        ),
    },
    {
      key: "amount",
      label: "Amount (₹)",
      align: "right",
      render: (item) => (
        <span className="font-black text-rose-600 dark:text-rose-400 font-mono text-sm">
          ₹{Number(item.amount).toLocaleString("en-IN")}
        </span>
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
              <ReceiptText className="w-5 h-5" />
            </div>
            Classroom Expenses & Operational Bills
          </h1>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Track daily coaching running costs, xerox printouts, rent, and utility bills.
          </p>
        </div>

        <Button
          startContent={<Plus className="w-4 h-4" />}
          className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl text-xs font-heading cursor-pointer shrink-0"
          onPress={onOpen}
        >
          Record New Expense
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border border-meraki-border dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 shadow-2xs rounded-2xl">
          <CardBody className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Total Outflow (Kharch)
              </p>
              <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                ₹{totalExpense.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-6 h-6" />
            </div>
          </CardBody>
        </Card>

        <Card className="border border-meraki-border dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 shadow-2xs rounded-2xl">
          <CardBody className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Rent & Electricity
              </p>
              <h3 className="text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
                ₹{rentAndPower.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <ReceiptText className="w-6 h-6" />
            </div>
          </CardBody>
        </Card>

        <Card className="border border-meraki-border dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 shadow-2xs rounded-2xl">
          <CardBody className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Printing & Xerox
              </p>
              <h3 className="text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
                ₹{printingXerox.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
              <ReceiptText className="w-6 h-6" />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Expenses Table */}
      <div className="space-y-4">
        <CommonTableView<ExpenseItem>
          columns={columns}
          data={expenses}
          isLoading={isLoading}
          keyExtractor={(item) => String(item.id)}
          emptyMessage="No expenses recorded yet. Click 'Record New Expense' to log institute bills."
        />
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal isOpen={isOpen} onClose={onClose} />
    </div>
  );
}
