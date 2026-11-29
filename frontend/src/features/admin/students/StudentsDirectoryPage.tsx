import React, { useState, useEffect, useMemo } from "react";
import { Pagination } from "@heroui/react";
import { toast } from "sonner";
import { studentsApi } from "./students.api";
import { StudentItem } from "./students.types";
import { StudentsFilterBar } from "./components/StudentsFilterBar";
import { StudentsStandardTabs } from "./components/StudentsStandardTabs";
import { StudentsDataView } from "./components/StudentsDataView";
import { StudentFormModal } from "./components/StudentFormModal";
import { ConfirmDeleteModal, SEOHead, CommonSearchModal } from "../../../components/common";

export default function StudentsDirectoryPage() {
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedStandard, setSelectedStandard] = useState("all");
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [page, setPage] = useState(1);
  const rowsPerPage = 8;

  // Modal states: Unified Form Modal & Common Delete Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentItem | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<StudentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);

  // Auto-reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [search, selectedStandard, selectedBatch, selectedStatus]);

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const res = await studentsApi.list({});

      if (res.success && Array.isArray(res.data)) {
        const mapped: StudentItem[] = res.data.map((item) => {
          const rawBatch = item.batch || "10th (Batch A)";
          const classMatch =
            (item as any).className ||
            (rawBatch.includes("12th")
              ? "12th"
              : rawBatch.includes("11th")
              ? "11th"
              : rawBatch.includes("9th")
              ? "9th"
              : "10th");

          return {
            id: item.id,
            name: item.name || "Student",
            rollNo: item.rollNo || String(item.id),
            phone: item.phone || "N/A",
            email: item.email || "",
            batch: rawBatch,
            className: classMatch,
            attendancePct: typeof item.attendancePct === "number" ? item.attendancePct : 100,
            feeStatus: "PAID",
            parentPhone: item.parentPhone || "",
            schoolName: item.schoolName || "",
            dob: item.dob || "",
            address: item.address || "",
            pincode: (item as any).pincode || "",
            photoUrl: (item as any).photoUrl || "",
            previousMarks: (item as any).previousMarks || "",
            dateOfAdmission: (item as any).dateOfAdmission || "",
            status: item.status || "ACTIVE",
            paymentPlan: item.paymentPlan || "1_MONTH",
            totalCourseFee: item.totalCourseFee || 10800,
            feeDueDay: item.feeDueDay || 5,
          };
        });
        setStudents(mapped);
      } else {
        setStudents([]);
      }
    } catch {
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Compute live enrolled student counts per standard
  const standardCounts = useMemo(() => {
    const counts = { all: students.length, "9th": 0, "10th": 0, "11th": 0, "12th": 0 };
    students.forEach((s) => {
      const std =
        s.className ||
        (s.batch?.includes("12th")
          ? "12th"
          : s.batch?.includes("11th")
          ? "11th"
          : s.batch?.includes("9th")
          ? "9th"
          : "10th");
      if (std in counts) {
        counts[std as "9th" | "10th" | "11th" | "12th"]++;
      }
    });
    return counts;
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const std =
        student.className ||
        (student.batch?.includes("12th")
          ? "12th"
          : student.batch?.includes("11th")
          ? "11th"
          : student.batch?.includes("9th")
          ? "9th"
          : "10th");

      const matchesStandard =
        selectedStandard === "all" ||
        std.toLowerCase() === selectedStandard.toLowerCase() ||
        student.batch.toLowerCase().includes(selectedStandard.toLowerCase());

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
  const handleAddNew = () => {
    setActiveStudent(null);
    setIsFormOpen(true);
  };

  // Open Edit Form
  const handleEdit = (student: StudentItem) => {
    setActiveStudent(student);
    setIsFormOpen(true);
  };

  // Quick 1-Click Status Toggle with 0ms Optimistic UI & Automatic Rollback on Error
  const handleToggleStatus = async (student: StudentItem) => {
    const currentStatus = student.status || "ACTIVE";
    const nextStatus: "ACTIVE" | "INACTIVE" = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const nextLabel = nextStatus === "ACTIVE" ? "Active" : "Inactive / Left";

    // 1. Optimistic Update: Update React state IMMEDIATELY (0ms perceived latency!)
    setStudents((prev) =>
      prev.map((s) => (s.id === student.id ? { ...s, status: nextStatus } : s))
    );
    toast.success(`Marked ${student.name} as ${nextLabel}`);

    // 2. Background Sync
    try {
      await studentsApi.update(Number(student.id), {
        status: nextStatus,
      });
    } catch (err: unknown) {
      // 3. Rollback on failure!
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, status: currentStatus } : s))
      );
      const msg = err instanceof Error ? err.message : "Failed to update status";
      toast.error(`Status update reverted: ${msg}`);
    }
  };

  // Safe Delete Handler using Common ConfirmDeleteModal
  const handleDeleteConfirm = async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);
    try {
      await studentsApi.delete(Number(deletingStudent.id));
      toast.success(`Removed student ${deletingStudent.name} successfully!`);
      setStudents((prev) => prev.filter((s) => s.id !== deletingStudent.id));
      setDeletingStudent(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete student";
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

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
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((prev) => (prev === "card" ? "table" : "card"))}
        onAddNew={handleAddNew}
        isLoading={isLoading}
      />

      <StudentsStandardTabs
        selectedStandard={selectedStandard}
        onSelectStandard={setSelectedStandard}
        counts={standardCounts}
      />

      <StudentsDataView
        students={paginatedStudents}
        isLoading={isLoading}
        viewMode={viewMode}
        onEdit={handleEdit}
        onDelete={(student) => setDeletingStudent(student)}
        onAddNew={handleAddNew}
        onToggleStatus={handleToggleStatus}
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
            onChange={(newPage) => setPage(newPage)}
            classNames={{
              cursor: "bg-meraki-teal text-white font-bold",
              item: "text-xs font-semibold rounded-xl",
            }}
          />
        </div>
      )}

      <StudentFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setActiveStudent(null);
        }}
        studentId={activeStudent?.id}
        initialData={activeStudent}
        existingStudents={students}
        onSuccess={(savedStudent, isEdit) => {
          if (isEdit) {
            setStudents((prev) =>
              prev.map((s) => (s.id === savedStudent.id ? savedStudent : s))
            );
          } else {
            setStudents((prev) => [savedStudent, ...prev]);
            fetchStudents();
          }
        }}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingStudent)}
        onOpenChange={(open) => !open && setDeletingStudent(null)}
        title="Remove Student Profile"
        itemName={deletingStudent ? `${deletingStudent.name} (Roll #${deletingStudent.rollNo})` : undefined}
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
                Roll #{s.rollNo} • {s.batch}
              </p>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">{s.phone}</span>
          </div>
        )}
      />
    </div>
  );
}
