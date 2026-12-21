import React, { Suspense, lazy, useState, useEffect, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pagination } from "@heroui/react";
import {
  HeroGridIcon as LayoutGrid,
  HeroListIcon as List,
} from "../../../components/common/HeroIcons";
import { toast } from "sonner";
import { studentsApi } from "./students.api";
import { studentQueryKeys, useStudentsQuery } from "./students.queries";
import { StudentItem } from "./students.types";
import { StudentsFilterBar } from "./components/StudentsFilterBar";
import { StudentsStandardTabs } from "./components/StudentsStandardTabs";
import { StudentsDataView } from "./components/StudentsDataView";
import { PromoteStudentModal } from "./components/PromoteStudentModal";
import { BulkPromoteModal } from "./components/BulkPromoteModal";
import { ConfirmDeleteModal, SEOHead, CommonSearchModal } from "../../../components/common";

const StudentFormModal = lazy(() =>
  import("./components/StudentFormModal").then((m) => ({
    default: m.StudentFormModal,
  }))
);

export default function StudentsDirectoryPage() {
  const queryClient = useQueryClient();
  const { data: rawStudents = [], isLoading } = useStudentsQuery();
  const [search, setSearch] = useState("");
  const [selectedStandard, setSelectedStandard] = useState("all");
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [page, setPage] = useState(1);
  const rowsPerPage = 8;

  const students: StudentItem[] = useMemo(
    () =>
      (rawStudents as any[]).map((item) => ({
        id: item.id,
        name: item.name || "Student",
        rollNo: item.rollNo || String(item.id),
        phone: item.phone || "N/A",
        email: item.email || "",
        batch: item.batch || "Batch A",
        className: item.batch?.includes("12th")
          ? "12th"
          : item.batch?.includes("11th")
            ? "11th"
            : item.batch?.includes("9th")
              ? "9th"
              : "10th",
        attendancePct: typeof item.attendancePct === "number" ? item.attendancePct : 100,
        feeStatus: "PAID",
        parentPhone: item.parentPhone || "",
        schoolName: item.schoolName || "",
        dob: item.dob || "",
        address: item.address || "",
        pincode: item.pincode || "",
        photoUrl: item.photoUrl || "",
        previousMarks: item.previousMarks || "",
        dateOfAdmission: item.dateOfAdmission || "",
        promotionHistory: Array.isArray(item.promotionHistory) ? item.promotionHistory : [],
        status: item.status || "ACTIVE",
        paymentPlan: item.paymentPlan || "1_MONTH",
        totalCourseFee: item.totalCourseFee || 10800,
        feeDueDay: item.feeDueDay || 5,
      })),
    [rawStudents]
  );

  // Real-time student counts per standard
  const standardCounts = useMemo(() => {
    return {
      all: students.length,
      "9th": students.filter((s) => s.className === "9th" || s.batch?.includes("9th")).length,
      "10th": students.filter((s) => s.className === "10th" || s.batch?.includes("10th")).length,
      "11th": students.filter((s) => s.className === "11th" || s.batch?.includes("11th")).length,
      "12th": students.filter((s) => s.className === "12th" || s.batch?.includes("12th")).length,
    };
  }, [students]);

  // Modal states: Unified Form Modal & Common Delete Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentItem | null>(null);
  const [promotingStudent, setPromotingStudent] = useState<StudentItem | null>(null);
  const [isBulkPromoteOpen, setIsBulkPromoteOpen] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<StudentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);

  // Auto-reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [search, selectedStandard, selectedBatch, selectedStatus]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesStandard =
        selectedStandard === "all" ||
        student.className === selectedStandard ||
        student.batch?.toLowerCase().includes(selectedStandard.toLowerCase());

      const matchesBatch =
        selectedBatch === "all" ||
        student.batch.toLowerCase().includes(selectedBatch.toLowerCase());

      const matchesStatus =
        selectedStatus === "ALL" ||
        (student.status || "ACTIVE").toUpperCase() === selectedStatus.toUpperCase();

      const matchesSearch =
        !search.trim() ||
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.rollNo.toLowerCase().includes(search.toLowerCase()) ||
        student.phone.includes(search);

      return matchesStandard && matchesBatch && matchesStatus && matchesSearch;
    });
  }, [students, search, selectedStandard, selectedBatch, selectedStatus]);

  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage) || 1;

  const paginatedStudents = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredStudents.slice(start, start + rowsPerPage);
  }, [filteredStudents, page, rowsPerPage]);

  // Open Create Form
  const handleAddNew = useCallback(() => {
    setActiveStudent(null);
    setIsFormOpen(true);
  }, []);

  // Open Edit Form
  const handleEdit = useCallback((student: StudentItem) => {
    setActiveStudent(student);
    setIsFormOpen(true);
  }, []);

  // Quick 1-Click Status Toggle with 0ms Optimistic UI & Automatic Rollback on Error
  const handleToggleStatus = useCallback(
    async (student: StudentItem) => {
      const currentStatus = student.status || "ACTIVE";
      const nextStatus: "ACTIVE" | "INACTIVE" = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      const nextLabel = nextStatus === "ACTIVE" ? "Active" : "Inactive / Left";
      const listKey = studentQueryKeys.list(undefined);

      // 1. Optimistic Cache Update
      queryClient.setQueryData(listKey, (prev: any[] = []) =>
        prev.map((s) => (s.id === student.id ? { ...s, status: nextStatus } : s))
      );
      toast.success(`Marked ${student.name} as ${nextLabel}`);

      // 2. Background Sync
      try {
        await studentsApi.update(Number(student.id), {
          status: nextStatus,
        });
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
      } catch (err: unknown) {
        // 3. Rollback on failure
        queryClient.setQueryData(listKey, (prev: any[] = []) =>
          prev.map((s) => (s.id === student.id ? { ...s, status: currentStatus } : s))
        );
        const msg = err instanceof Error ? err.message : "Failed to update status";
        toast.error(`Status update reverted: ${msg}`);
      }
    },
    [queryClient]
  );

  // Safe Delete Handler using Common ConfirmDeleteModal
  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);
    try {
      await studentsApi.delete(Number(deletingStudent.id));
      toast.success(`Removed student ${deletingStudent.name} successfully!`);
      queryClient.setQueryData(studentQueryKeys.list(undefined), (prev: any[] = []) =>
        prev.filter((s) => s.id !== deletingStudent.id)
      );
      queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
      setDeletingStudent(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete student";
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  }, [deletingStudent, queryClient]);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setActiveStudent(null);
  }, []);

  const handleFormSuccess = useCallback(
    (savedStudent: StudentItem, isEdit: boolean) => {
      queryClient.setQueryData(studentQueryKeys.list(undefined), (prev: any[] = []) =>
        isEdit
          ? prev.map((s) => (s.id === savedStudent.id ? savedStudent : s))
          : [savedStudent, ...prev]
      );
      queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
    },
    [queryClient]
  );

  const handlePromoteSuccess = useCallback(
    (updatedStudent: StudentItem) => {
      queryClient.setQueryData(studentQueryKeys.list(undefined), (prev: any[] = []) =>
        prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
      );
      queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
    },
    [queryClient]
  );

  const handleClosePromote = useCallback(() => setPromotingStudent(null), []);
  const handleCloseDelete = useCallback((open: boolean) => !open && setDeletingStudent(null), []);

  return (
    <div className="space-y-6">
      <SEOHead
        title="Student Directory"
        description="Comprehensive directory to enroll, manage, and track student profiles, batch allocations, and parent WhatsApp contacts."
      />
      <StudentsFilterBar
        search={search}
        onSearchChange={setSearch}
        selectedBatch={selectedBatch}
        onBatchChange={setSelectedBatch}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        onAddNew={handleAddNew}
        onBulkPromote={() => setIsBulkPromoteOpen(true)}
        isLoading={isLoading}
        totalCount={students.length}
      />

      <StudentsStandardTabs
        selectedStandard={selectedStandard}
        onSelectStandard={setSelectedStandard}
        counts={standardCounts}
      />

      {/* Pre-Results Toolbar: Live Count & Unified Segmented Switch */}
      <div className="flex items-center justify-between gap-3 pt-1 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-xs font-heading font-medium text-zinc-600 dark:text-zinc-400 truncate">
            Showing{" "}
            <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
              {filteredStudents.length}
            </span>{" "}
            {filteredStudents.length === 1 ? "student" : "students"}
            {selectedStandard !== "all" && (
              <span className="hidden sm:inline"> in Class {selectedStandard}</span>
            )}
          </p>
        </div>

        {/* Single Integrated Segmented Toggle */}
        <div className="inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-slate-100 dark:bg-zinc-800/90 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("card")}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-heading transition-all duration-200 cursor-pointer ${viewMode === "card"
              ? "bg-white dark:bg-zinc-900 text-meraki-teal dark:text-teal-400 font-bold shadow-xs scale-[1.02]"
              : "text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white font-medium"
              }`}
            aria-label="Cards View"
            aria-pressed={viewMode === "card"}
          >
            <LayoutGrid size={13} className="shrink-0" />
            <span className="text-xs">Cards</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-heading transition-all duration-200 cursor-pointer ${viewMode === "table"
              ? "bg-white dark:bg-zinc-900 text-meraki-teal dark:text-teal-400 font-bold shadow-xs scale-[1.02]"
              : "text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white font-medium"
              }`}
            aria-label="Table View"
            aria-pressed={viewMode === "table"}
          >
            <List size={14} className="shrink-0" />
            <span className="text-xs">Table</span>
          </button>
        </div>
      </div>

      <StudentsDataView
        students={paginatedStudents}
        isLoading={isLoading}
        viewMode={viewMode}
        onEdit={handleEdit}
        onDelete={setDeletingStudent}
        onAddNew={handleAddNew}
        onToggleStatus={handleToggleStatus}
        onPromote={setPromotingStudent}
        search={search}
        selectedBatch={selectedBatch}
      />

      {!isLoading && filteredStudents.length > 0 && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-meraki-border dark:border-zinc-800">
          <p className="text-xs text-meraki-muted font-medium text-center sm:text-left">
            Showing <span className="font-bold text-meraki-deep-teal dark:text-white">{(page - 1) * rowsPerPage + 1}</span> to{" "}
            <span className="font-bold text-meraki-deep-teal dark:text-white">{Math.min(page * rowsPerPage, filteredStudents.length)}</span> of{" "}
            <span className="font-bold text-meraki-deep-teal dark:text-white">{filteredStudents.length}</span> students
          </p>

          <Pagination
            isCompact
            showControls
            color="primary"
            page={page}
            total={totalPages}
            onChange={setPage}
            classNames={{
              cursor: "bg-meraki-teal text-white font-bold",
              item: "text-xs font-semibold rounded-xl",
            }}
          />
        </div>
      )}

      {isFormOpen && (
        <Suspense fallback={null}>
          <StudentFormModal
            isOpen={isFormOpen}
            onClose={handleCloseForm}
            studentId={activeStudent?.id}
            initialData={activeStudent}
            existingStudents={students}
            onSuccess={handleFormSuccess}
          />
        </Suspense>
      )}

      <PromoteStudentModal
        isOpen={Boolean(promotingStudent)}
        onClose={handleClosePromote}
        student={promotingStudent}
        existingStudents={students}
        onSuccess={handlePromoteSuccess}
      />

      <BulkPromoteModal
        isOpen={isBulkPromoteOpen}
        onClose={() => setIsBulkPromoteOpen(false)}
        students={students}
        initialStandard={selectedStandard}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: studentQueryKeys.all })}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingStudent)}
        onOpenChange={handleCloseDelete}
        title="Remove Student Profile"
        itemName={deletingStudent ? `${deletingStudent.name} (Roll ${deletingStudent.rollNo})` : undefined}
        itemType="student"
        description="This action will remove their student profile and revoke portal login credentials."
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
      />

      <CommonSearchModal<StudentItem>
        isOpen={isQuickSearchOpen}
        onClose={() => setIsQuickSearchOpen(false)}
        title="Quick Search Students"
        placeholder="Type student name or roll number..."
        items={students}
        filterFn={(s, q) =>
          s.name.toLowerCase().includes(q) ||
          s.rollNo.toLowerCase().includes(q) ||
          s.phone.includes(q)
        }
        onSelect={(selected) => handleEdit(selected)}
        renderItem={(s) => (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-xs text-zinc-900 dark:text-white font-heading">
                {s.name}
              </p>
              <p className="text-[11px] font-mono text-zinc-500">
                Roll {s.rollNo} • {s.batch}
              </p>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">{s.phone}</span>
          </div>
        )}
      />
    </div>
  );
}
