import React, { Suspense, lazy, useState, useMemo, useEffect } from "react";
import { useDisclosure, Pagination } from "@heroui/react";
import { toast } from "sonner";
import {
  ConfirmDeleteModal,
  SEOHead,
} from "../../../components/common";
import { RevisionNoteItem } from "@meraki/shared";
import { useRevisionQuery, useDeleteRevisionMutation } from "./revision.queries";
import {
  RevisionFilterBar,
  RevisionDataView,
} from "./components";

const UploadRevisionModal = lazy(() =>
  import("./components/UploadRevisionModal").then((m) => ({
    default: m.UploadRevisionModal,
  }))
);

export default function RevisionNotesPage() {
  const { data: dbItems = [], isLoading } = useRevisionQuery();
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
  const [deleteTarget, setDeleteTarget] = useState<RevisionNoteItem | null>(null);
  const deleteMutation = useDeleteRevisionMutation();

  // Real data only from database query, zero static dummy data fallback
  const items: RevisionNoteItem[] = useMemo(() => {
    return (dbItems as RevisionNoteItem[]) || [];
  }, [dbItems]);

  const handleDeleteClick = (item: RevisionNoteItem) => {
    setDeleteTarget(item);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(Number(deleteTarget.id));
    setDeleteTarget(null);
  };

  const filtered = useMemo(() => {
    return items.filter((r) => {
      const matchType = filterType === "ALL" || r.type === filterType;
      const q = search.toLowerCase();
      const matchSearch =
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.className.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [items, filterType, search]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage) || 1;
  const paginatedRevision = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  return (
    <div className="space-y-6">
      <SEOHead
        title="Revision Materials & Formula Sheets"
        description="Quick formula sheets, mind maps, and doubt resolution summaries for Slot 2 Revision"
      />

      {/* 1. Standardized Filter & Control Bar */}
      <RevisionFilterBar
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
      <RevisionDataView
        data={paginatedRevision}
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
            <span className="font-bold text-meraki-deep-teal dark:text-white">{filtered.length}</span> materials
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

      {/* 3. Upload Revision Material Modal (Lazy-loaded on demand) */}
      {isUploadOpen && (
        <Suspense fallback={null}>
          <UploadRevisionModal
            isOpen={isUploadOpen}
            onClose={closeUpload}
          />
        </Suspense>
      )}

      {/* 4. Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={onDeleteOpenChange}
        title="Delete Revision Material"
        itemName={deleteTarget?.title}
        itemType="revision sheet"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
