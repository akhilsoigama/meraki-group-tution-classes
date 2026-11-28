import React, { useMemo } from "react";
import { Card, CardBody, Button, useDisclosure, Chip } from "@heroui/react";
import { CopyDocumentBulkIcon, Plus, Activity, NewFile, Server } from "@heroui/shared-icons";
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
              <Server fill="currentColor" className="w-3 h-3 text-meraki-teal shrink-0" />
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
            <NewFile fill="currentColor" className="w-3.5 h-3.5" /> View Slip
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <CopyDocumentBulkIcon width={20} height={20} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Classroom Expenses & Operational Bills
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Track daily coaching running costs, xerox printouts, rent, and utility bills.
            </p>
          </div>
        </div>

        <Button
          size="sm"
          startContent={<Plus fill="currentColor" width={15} height={15} />}
          className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl h-9 px-4 text-xs font-heading cursor-pointer shrink-0"
          onPress={onOpen}
        >
          Record New Expense
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        <Card
          shadow="none"
          className="border border-slate-200/80 dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 shadow-xs dark:shadow-none rounded-2xl p-1 hover:border-rose-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 flex items-center justify-between overflow-visible">
            <div className="min-w-0">
              <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Total Outflow (Kharch)
              </p>
              <h3 className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                ₹{totalExpense.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Activity fill="currentColor" width={18} height={18} />
            </div>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="border border-slate-200/80 dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 shadow-xs dark:shadow-none rounded-2xl p-1 hover:border-meraki-teal/40 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 flex items-center justify-between overflow-visible">
            <div className="min-w-0">
              <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Rent & Electricity
              </p>
              <h3 className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
                ₹{rentAndPower.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-300 flex items-center justify-center shrink-0">
              <CopyDocumentBulkIcon fill="currentColor" width={18} height={18} />
            </div>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="border border-slate-200/80 dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 shadow-xs dark:shadow-none rounded-2xl p-1 hover:border-amber-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 flex items-center justify-between overflow-visible">
            <div className="min-w-0">
              <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Printing & Xerox
              </p>
              <h3 className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
                ₹{printingXerox.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <CopyDocumentBulkIcon fill="currentColor" width={18} height={18} />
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
          renderMobileCard={(item) => (
            <Card
              shadow="none"
              className="border border-meraki-border dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 rounded-2xl shadow-2xs"
            >
              <CardBody className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-sm text-meraki-deep-teal dark:text-white font-heading block truncate">
                      {item.title}
                    </span>
                    {item.vendorName && (
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1 mt-0.5 truncate">
                        <Server fill="currentColor" className="w-3 h-3 text-meraki-teal shrink-0" />
                        Payee: {item.vendorName}
                      </span>
                    )}
                  </div>
                  <span className="font-black text-rose-600 dark:text-rose-400 font-mono text-base shrink-0">
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800 text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Chip size="sm" variant="flat" color="default" className="text-[10px] font-bold">
                      {String(item.category || "GENERAL").replace("_", " ")}
                    </Chip>
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      {item.paymentMode || "UPI"} • {formatDateDMY(item.expenseDate || item.date)}
                    </span>
                  </div>
                  {item.receiptUrl && (
                    <a
                      href={item.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-meraki-teal hover:underline shrink-0"
                    >
                      <NewFile className="w-3.5 h-3.5" /> Slip
                    </a>
                  )}
                </div>
              </CardBody>
            </Card>
          )}
        />
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal isOpen={isOpen} onClose={onClose} />
    </div>
  );
}
