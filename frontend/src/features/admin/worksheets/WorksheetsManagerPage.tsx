import React, { useState, useMemo, useEffect } from "react";
import { useDisclosure, Pagination } from "@heroui/react";
import { toast } from "sonner";
import {
  useWorksheetsQuery,
  useDeleteWorksheetMutation,
} from "./worksheets.queries";
import {
  ConfirmDeleteModal,
  SEOHead,
} from "../../../components/common";
import {
  WorksheetModal,
  WorksheetStudioModal,
  WorksheetsFilterBar,
  WorksheetsDataView,
} from "./components";
import { WorksheetItem } from "@meraki/shared";

export default function WorksheetsManagerPage() {
  const [selectedClass, setSelectedClass] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [previewWorksheet, setPreviewWorksheet] = useState<WorksheetItem | null>(null);
  const [page, setPage] = useState(1);
  const rowsPerPage = 8;

  // TanStack Query Hooks
  const { data: worksheets = [], isLoading, refetch } = useWorksheetsQuery(selectedClass);
  const deleteMutation = useDeleteWorksheetMutation();

  // Reset page to 1 on filter or search change
  useEffect(() => {
    setPage(1);
  }, [search, selectedClass]);

  // Modals state
  const {
    isOpen: isModalOpen,
    onOpen: openUploadModal,
    onOpenChange: onModalOpenChange,
  } = useDisclosure();

  const [activeWorksheet, setActiveWorksheet] = useState<WorksheetItem | null>(null);

  const {
    isOpen: isDeleteOpen,
    onOpen: openDeleteModal,
    onOpenChange: onDeleteOpenChange,
  } = useDisclosure();
  const [deleteTarget, setDeleteTarget] = useState<WorksheetItem | null>(null);

  const handleEditClick = (item: WorksheetItem) => {
    setActiveWorksheet(item);
    openUploadModal();
  };

  const handleCreateClick = () => {
    setActiveWorksheet(null);
    openUploadModal();
  };

  const handleDeleteClick = (item: WorksheetItem) => {
    setDeleteTarget(item);
    openDeleteModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(Number(deleteTarget.id));
      toast.success("Worksheet deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete worksheet");
    }
  };

  // Filter & Search Logic
  const filteredWorksheets = useMemo(() => {
    return (worksheets as WorksheetItem[]).filter((w) => {
      const matchClass = selectedClass === "ALL" || w.className === selectedClass;
      const q = search.toLowerCase();
      const matchSearch =
        (w.chapter && w.chapter.toLowerCase().includes(q)) ||
        (w.title && w.title.toLowerCase().includes(q));
      return matchClass && matchSearch;
    });
  }, [worksheets, selectedClass, search]);

  const totalPages = Math.ceil(filteredWorksheets.length / rowsPerPage) || 1;
  const paginatedWorksheets = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredWorksheets.slice(start, start + rowsPerPage);
  }, [filteredWorksheets, page, rowsPerPage]);

  return (
    <div className="space-y-6">
      <SEOHead
        title="Worksheets Manager"
        description="Chapter-wise practice sheets, numerical questions, and solution keys."
      />

      {/* 1. Standardized Filter & Control Bar */}
      <WorksheetsFilterBar
        search={search}
        onSearchChange={setSearch}
        selectedClass={selectedClass}
        onClassChange={setSelectedClass}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((m) => (m === "card" ? "table" : "card"))}
        onAddNew={handleCreateClick}
        isLoading={isLoading}
      />

      {/* 2. Standardized Common Data View (Cards vs Table) */}
      <WorksheetsDataView
        data={paginatedWorksheets}
        isLoading={isLoading}
        viewMode={viewMode}
        search={search}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        onPreview={setPreviewWorksheet}
        onAddNew={handleCreateClick}
      />

      {/* 3. Pagination Bar */}
      {!isLoading && filteredWorksheets.length > 0 && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-meraki-border dark:border-zinc-800">
          <p className="text-xs text-meraki-muted font-medium">
            Showing <span className="font-bold text-meraki-deep-teal dark:text-white">{(page - 1) * rowsPerPage + 1}</span> to{" "}
            <span className="font-bold text-meraki-deep-teal dark:text-white">{Math.min(page * rowsPerPage, filteredWorksheets.length)}</span> of{" "}
            <span className="font-bold text-meraki-deep-teal dark:text-white">{filteredWorksheets.length}</span> worksheets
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

      {/* 3. Upload & Edit Modal (Powered by CommonModal) */}
      <WorksheetModal
        isOpen={isModalOpen}
        onOpenChange={onModalOpenChange}
        worksheet={activeWorksheet}
        onSuccess={() => refetch()}
      />

      {/* 4. Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={onDeleteOpenChange}
        title="Delete Worksheet"
        itemName={deleteTarget?.title}
        itemType="worksheet"
        isLoading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />

      {/* 5. Full-Screen Studio Inspection Lightbox Modal */}
      <WorksheetStudioModal
        isOpen={Boolean(previewWorksheet)}
        onClose={() => setPreviewWorksheet(null)}
        worksheet={previewWorksheet}
      />
    </div>
  );
}
