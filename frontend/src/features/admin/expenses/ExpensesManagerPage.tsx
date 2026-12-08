import React, { useState, useMemo } from "react";
import { Card, CardBody, Button, useDisclosure, Chip } from "@heroui/react";
import {
  HeroReceiptIcon as Receipt,
  HeroPlusIcon as Plus,
  HeroTrendingIcon as TrendingDown,
  HeroBuildingIcon as Building2,
  HeroPrinterIcon as Printer,
  HeroFileTextIcon as FileText,
  HeroReceiptIcon as Store,
  HeroEditIcon as Pencil,
  HeroDeleteIcon as Trash2,
  HeroRefreshIcon as RotateCcw,
} from "../../../components/common/HeroIcons";
import {
  CommonTableView,
  CommonSearchBar,
  CommonPagination,
  usePagination,
  ConfirmDeleteModal,
  DocumentPreviewModal,
} from "../../../components/common";
import { TableColumn, formatDateDMY } from "@meraki/shared";
import { useExpensesQuery, useDeleteExpenseMutation } from "./expenses.queries";
import { ExpenseItem } from "./expenses.api";
import { AddExpenseModal } from "./components";

const EXPENSE_CATEGORIES = [
  { key: "ALL", label: "All Categories" },
  { key: "RENT", label: "Rent" },
  { key: "ELECTRICITY", label: "Electricity" },
  { key: "PRINTING_XEROX", label: "Printing & Xerox" },
  { key: "STATIONERY", label: "Stationery" },
  { key: "MAINTENANCE", label: "Maintenance" },
  { key: "STAFF_SALARY", label: "Staff Salary" },
  { key: "REFRESHMENTS", label: "Refreshments" },
  { key: "GENERAL", label: "General" },
];

export default function ExpensesManagerPage() {
  const { data: dbExpenses = [], isLoading } = useExpensesQuery();
  const deleteMutation = useDeleteExpenseMutation();

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<ExpenseItem | null>(null);
  const [previewSlip, setPreviewSlip] = useState<ExpenseItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const expenses: ExpenseItem[] = useMemo(() => {
    return Array.isArray(dbExpenses) ? dbExpenses : [];
  }, [dbExpenses]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((item) => {
      if (categoryFilter !== "ALL" && String(item.category).toUpperCase() !== categoryFilter) {
        return false;
      }
      if (q) {
        const haystack = [
          item.title,
          item.vendorName || "",
          item.category || "",
          item.paymentMode || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [expenses, categoryFilter, searchQuery]);

  const {
    page,
    setPage,
    totalPages,
    pageSize,
    totalItems,
    paginatedItems,
  } = usePagination(filteredExpenses, 8, `${categoryFilter}|${searchQuery}`);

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

  const handleOpenCreate = () => {
    setEditingExpense(null);
    onOpen();
  };

  const handleOpenEdit = (item: ExpenseItem) => {
    setEditingExpense(item);
    onOpen();
  };

  const handleCloseModal = () => {
    setEditingExpense(null);
    onClose();
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense?.id) return;
    await deleteMutation.mutateAsync(deletingExpense.id);
    setDeletingExpense(null);
  };

  const hasActiveFilters = categoryFilter !== "ALL" || searchQuery.trim().length > 0;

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
              <Store className="w-3 h-3 text-meraki-teal shrink-0" />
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
          {String(item.category || "GENERAL").replace(/_/g, " ")}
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
        <span className="text-meraki-muted dark:text-zinc-400 font-mono text-xs">
          {formatDateDMY(item.expenseDate || item.date)}
        </span>
      ),
    },
    {
      key: "receipt",
      label: "Receipt / Bill",
      render: (item) =>
        item.receiptUrl ? (
          <Button
            size="sm"
            variant="flat"
            onPress={() => setPreviewSlip(item)}
            startContent={<FileText className="w-3.5 h-3.5 text-meraki-teal" />}
            className="bg-meraki-teal/10 text-meraki-teal font-bold text-[11px] h-7 px-2.5 rounded-lg cursor-pointer"
          >
            View Slip
          </Button>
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <Receipt className="w-5 h-5" />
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
          startContent={<Plus className="w-4 h-4" />}
          className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl h-9 px-4 text-xs font-heading cursor-pointer shrink-0"
          onPress={handleOpenCreate}
        >
          Record New Expense
        </Button>
      </div>

      {/* KPI Cards (Borderless HeroUI Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-4 flex flex-row items-center justify-between">
            <div className="min-w-0">
              <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Total Outflow (Kharch)
              </p>
              <h3 className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                ₹{totalExpense.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <TrendingDown className="w-5 h-5" />
            </div>
          </CardBody>
        </Card>

        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-4 flex flex-row items-center justify-between">
            <div className="min-w-0">
              <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Rent & Electricity
              </p>
              <h3 className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
                ₹{rentAndPower.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-300 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
          </CardBody>
        </Card>

        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-4 flex flex-row items-center justify-between">
            <div className="min-w-0">
              <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider font-heading">
                Printing & Xerox
              </p>
              <h3 className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
                ₹{printingXerox.toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Printer className="w-5 h-5" />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Search & Category Filter Bar */}
      <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
        <CardBody className="p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CommonSearchBar
              value={searchQuery}
              onValueChange={setSearchQuery}
              placeholder="Search expense title, payee, or payment mode..."
              size="sm"
              className="sm:max-w-sm"
            />
            {hasActiveFilters && (
              <Button
                size="sm"
                variant="flat"
                startContent={<RotateCcw className="w-3.5 h-3.5" />}
                onPress={() => {
                  setCategoryFilter("ALL");
                  setSearchQuery("");
                }}
                className="bg-meraki-teal/10 text-meraki-teal font-bold rounded-xl text-xs cursor-pointer font-heading self-start sm:self-auto"
              >
                Reset Filters
              </Button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {EXPENSE_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.key;
              return (
                <Button
                  key={cat.key}
                  size="sm"
                  radius="full"
                  variant={active ? "solid" : "flat"}
                  onPress={() => setCategoryFilter(cat.key)}
                  className={`h-7 px-3 text-[11px] font-bold whitespace-nowrap shrink-0 font-heading cursor-pointer ${
                    active
                      ? "bg-meraki-deep-teal dark:bg-meraki-teal text-white"
                      : "bg-slate-100 dark:bg-zinc-800 text-meraki-muted dark:text-zinc-400"
                  }`}
                >
                  {cat.label}
                </Button>
              );
            })}
          </div>
        </CardBody>
      </Card>

      {/* Expenses Table & Mobile Cards */}
      <div className="space-y-4">
        <CommonTableView<ExpenseItem>
          columns={columns}
          data={paginatedItems}
          isLoading={isLoading}
          keyExtractor={(item) => String(item.id)}
          emptyMessage={
            hasActiveFilters
              ? "No expenses match your search or category filter."
              : "No expenses recorded yet. Click 'Record New Expense' to log institute bills."
          }
          rowActions={(item) => ({
            onEdit: () => handleOpenEdit(item),
            editLabel: "Edit Expense",
            onDelete: () => setDeletingExpense(item),
            deleteLabel: "Delete Expense",
          })}
          renderMobileCard={(item) => (
            <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
              <CardBody className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-sm text-meraki-deep-teal dark:text-white font-heading block truncate">
                      {item.title}
                    </span>
                    {item.vendorName && (
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1 mt-0.5 truncate">
                        <Store className="w-3 h-3 text-meraki-teal shrink-0" />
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
                      {String(item.category || "GENERAL").replace(/_/g, " ")}
                    </Chip>
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      {item.paymentMode || "UPI"} • {formatDateDMY(item.expenseDate || item.date)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {item.receiptUrl && (
                      <Button
                        isIconOnly
                        size="sm"
                        variant="flat"
                        onPress={() => setPreviewSlip(item)}
                        className="w-7 h-7 min-w-7 rounded-lg bg-meraki-teal/10 text-meraki-teal cursor-pointer"
                        title="View Slip"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button
                      isIconOnly
                      size="sm"
                      variant="flat"
                      onPress={() => handleOpenEdit(item)}
                      className="w-7 h-7 min-w-7 rounded-lg bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      title="Edit Expense"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="flat"
                      color="danger"
                      onPress={() => setDeletingExpense(item)}
                      className="w-7 h-7 min-w-7 rounded-lg cursor-pointer"
                      title="Delete Expense"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        />

        <CommonPagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          itemLabel="expenses"
          onPageChange={setPage}
        />
      </div>

      {/* Add / Edit Expense Modal */}
      <AddExpenseModal
        isOpen={isOpen}
        onClose={handleCloseModal}
        initialData={editingExpense}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingExpense)}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        title="Delete Expense"
        itemName={deletingExpense?.title}
        itemType="expense"
        description="This will permanently remove this expense entry and any attached receipt slip."
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />

      {/* Receipt / Slip Preview Modal */}
      {previewSlip && (
        <DocumentPreviewModal
          isOpen={Boolean(previewSlip)}
          onClose={() => setPreviewSlip(null)}
          title={previewSlip.title}
          subtitle={`${String(previewSlip.category || "GENERAL").replace(/_/g, " ")} • ₹${Number(previewSlip.amount).toLocaleString("en-IN")}`}
          badge={previewSlip.paymentMode || "UPI"}
          fileUrl={previewSlip.receiptUrl}
          fileName={`${previewSlip.title.replace(/\s+/g, "_")}_receipt`}
        />
      )}
    </div>
  );
}
