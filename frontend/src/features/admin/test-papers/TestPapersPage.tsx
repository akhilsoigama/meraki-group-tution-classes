import React, { Suspense, lazy, useState, useMemo, useEffect } from "react";
import { useDisclosure, Pagination } from "@heroui/react";
import { toast } from "sonner";
import {
  ConfirmDeleteModal,
  SEOHead,
} from "../../../components/common";
import { TestPaperItem } from "@meraki/shared";
import { useTestPapersQuery, useDeleteTestPaperMutation } from "./test-papers.queries";
import {
  TestPapersFilterBar,
  TestPapersDataView,
} from "./components";

const UploadTestPaperModal = lazy(() =>
  import("./components/UploadTestPaperModal").then((m) => ({
    default: m.UploadTestPaperModal,
  }))
);

export default function TestPapersPage() {
  const { data: dbPapers = [], isLoading } = useTestPapersQuery();
  const [filterType, setFilterType] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [page, setPage] = useState(1);
  const rowsPerPage = 8;

  // Reset page to 1 on filter or search change
  useEffect(() => {
    setPage(1);
  }, [search, filterType]);

  const {
    isOpen: isUploadOpen,
    onOpen: openUpload,
    onClose: closeUpload,
  } = useDisclosure();

  const {
    isOpen: isDeleteOpen,
    onOpen: openDeleteModal,
    onOpenChange: onDeleteOpenChange,
  } = useDisclosure();
  const [deleteTarget, setDeleteTarget] = useState<TestPaperItem | null>(null);
  const deleteMutation = useDeleteTestPaperMutation();

  // Real data only from database query, zero static dummy data fallback
  const items: TestPaperItem[] = useMemo(() => {
    return (dbPapers as TestPaperItem[]) || [];
  }, [dbPapers]);

  const handleDeleteClick = (item: TestPaperItem) => {
    setDeleteTarget(item);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(Number(deleteTarget.id));
    setDeleteTarget(null);
  };

  const filtered = useMemo(() => {
    return items.filter((t) => {
      const matchType = filterType === "ALL" || t.testType === filterType;
      const q = search.toLowerCase();
      const matchSearch =
        t?.testTitle?.toLowerCase().includes(q) ||
        t?.subject?.toLowerCase().includes(q) ||
        t?.className?.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [items, filterType, search]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage) || 1;
  const paginatedTestPapers = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  return (
    <div className="space-y-6">
      <SEOHead
        title="Test Papers Repository"
        description="Question paper archive for Class Tests (C.T.) and Grand Tests (G.T.) with answer keys"
      />

      {/* 1. Standardized Filter & Control Bar */}
      <TestPapersFilterBar
        search={search}
        onSearchChange={setSearch}
        selectedType={filterType}
        onTypeChange={setFilterType}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((m) => (m === "card" ? "table" : "card"))}
        onAddNew={openUpload}
        isLoading={isLoading}
      />

      {/* 2. Standardized Common Data View (Cards vs Table) */}
      <TestPapersDataView
        data={paginatedTestPapers}
        isLoading={isLoading}
        viewMode={viewMode}
        search={search}
        onDelete={handleDeleteClick}
        onAddNew={openUpload}
      />

      {/* 3. Pagination Bar */}
      {!isLoading && filtered.length > 0 && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-meraki-border dark:border-zinc-800">
          <p className="text-xs text-meraki-muted font-medium">
            Showing <span className="font-bold text-meraki-deep-teal dark:text-white">{(page - 1) * rowsPerPage + 1}</span> to{" "}
            <span className="font-bold text-meraki-deep-teal dark:text-white">{Math.min(page * rowsPerPage, filtered.length)}</span> of{" "}
            <span className="font-bold text-meraki-deep-teal dark:text-white">{filtered.length}</span> papers
          </p>

          <Pagination
            isCompact
            showControls
            color="primary"
            page={page}
            total={totalPages}
            onChange={(newPage) => setPage(newPage)}
            classNames={{
              cursor: "bg-meraki-teal text-white font-bold",
              item: "text-xs font-semibold rounded-xl",
            }}
          />
        </div>
      )}

      {/* 3. Upload Question Paper Modal (Lazy-loaded on demand) */}
      {isUploadOpen && (
        <Suspense fallback={null}>
          <UploadTestPaperModal
            isOpen={isUploadOpen}
            onClose={closeUpload}
          />
        </Suspense>
      )}

      {/* 4. Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={onDeleteOpenChange}
        title="Delete Test Paper"
        itemName={deleteTarget?.testTitle}
        itemType="test paper"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
