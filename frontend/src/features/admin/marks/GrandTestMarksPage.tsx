import React, { Suspense, lazy, useState, useEffect, useMemo } from "react";
import { Button, useDisclosure } from "@heroui/react";
import { ArrowLeftIcon, EditIcon, CheckIcon, SearchIcon } from "@heroui/shared-icons";
import { toast } from "sonner";
import { api } from "../../../lib/api";
import { useRecordTestMarksMutation } from "./marks.queries";
import { CommonInput } from "../../../components/common";
import { TestItem, StudentScoreRow, formatDateDMY } from "./marks.types";
import { TestCardsCatalog } from "./components/TestCardsCatalog";

const TestKpiSummaryBar = lazy(() =>
  import("./components/TestKpiSummaryBar").then((m) => ({ default: m.TestKpiSummaryBar }))
);

const MarksheetTable = lazy(() =>
  import("./components/MarksheetTable").then((m) => ({ default: m.MarksheetTable }))
);
const MarksheetCardList = lazy(() =>
  import("./components/MarksheetCardList").then((m) => ({ default: m.MarksheetCardList }))
);
const CreateTestModal = lazy(() =>
  import("./components/CreateTestModal").then((m) => ({ default: m.CreateTestModal }))
);
const EditTestModal = lazy(() =>
  import("./components/EditTestModal").then((m) => ({ default: m.EditTestModal }))
);

export default function GrandTestMarksPage() {
  const [tests, setTests] = useState<TestItem[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "sheet">("grid");
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [studentsList, setStudentsList] = useState<StudentScoreRow[]>([]);
  const [editingTest, setEditingTest] = useState<TestItem | null>(null);

  // Loading states
  const [loadingTests, setLoadingTests] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const recordMarksMutation = useRecordTestMarksMutation();

  // Modal disclosures
  const {
    isOpen: isCreateOpen,
    onOpen: openCreateModal,
    onOpenChange: onCreateOpenChange,
  } = useDisclosure();

  const {
    isOpen: isEditOpen,
    onOpen: openEditModal,
    onOpenChange: onEditOpenChange,
  } = useDisclosure();

  // 1. Fetch General Tests (G.T.) sorted descending by date
  const fetchGeneralTests = async (autoSelectId?: number) => {
    setLoadingTests(true);
    try {
      const res = await api.tests.list({ testType: "GT" });
      if (res.success && Array.isArray(res.data)) {
        const sorted = [...res.data].sort(
          (a, b) => new Date(b.testDate).getTime() - new Date(a.testDate).getTime()
        );
        setTests(sorted);
        if (autoSelectId) {
          setSelectedTestId(autoSelectId);
          setViewMode("sheet");
        }
      }
    } catch {
      toast.error("Failed to load General Tests from database");
    } finally {
      setLoadingTests(false);
    }
  };

  useEffect(() => {
    fetchGeneralTests();
  }, []);

  const currentTest = tests.find((t) => t.id === selectedTestId);
  const totalMaxMarks = currentTest ? Number(currentTest.totalMarks) || 80 : 80;

  // 2. Fetch Students & Marks on test select
  const fetchStudentsAndMarks = async (test: TestItem) => {
    setLoadingStudents(true);
    try {
      const marksRes = await api.tests.getMarks(test.id);
      const studentMarks: any[] =
        marksRes.success && Array.isArray(marksRes.data) ? marksRes.data : [];

      const rows: StudentScoreRow[] = studentMarks.map((st) => {
        const isAbs = Boolean(st.isAbsent || st.remark === "AB");
        return {
          studentId: Number(st.studentId),
          name: st.studentName || "Student",
          rollNo: st.rollNo || "—",
          batch: st.batch || test.batch,
          marksObtained: isAbs
            ? 0
            : st.marksObtained !== undefined && st.marksObtained !== null && st.marksObtained !== ""
            ? Number(st.marksObtained)
            : "",
          remark: isAbs ? "AB" : (st.remark as "+" | "-" | "OK") || "OK",
          notes: st.notes || "",
          isAbsent: isAbs,
        };
      });

      // Sort by roll number
      rows.sort((a, b) => {
        const rollA = parseInt(a.rollNo, 10);
        const rollB = parseInt(b.rollNo, 10);
        if (!isNaN(rollA) && !isNaN(rollB)) return rollA - rollB;
        return a.rollNo.localeCompare(b.rollNo);
      });

      setStudentsList(rows);
    } catch {
      toast.error("Failed to load students for test");
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (currentTest) {
      fetchStudentsAndMarks(currentTest);
    } else {
      setStudentsList([]);
    }
  }, [selectedTestId]);

  // Handlers
  const handleToggleAbsent = (studentId: number) => {
    setStudentsList((prev) =>
      prev.map((row) => {
        if (row.studentId !== studentId) return row;
        const nowAbsent = !row.isAbsent;
        return {
          ...row,
          isAbsent: nowAbsent,
          marksObtained: nowAbsent ? 0 : "",
          remark: nowAbsent ? "AB" : "OK",
        };
      })
    );
  };

  const handleUpdateRow = (
    studentId: number,
    field: keyof StudentScoreRow,
    value: any
  ) => {
    setStudentsList((prev) =>
      prev.map((row) => (row.studentId === studentId ? { ...row, [field]: value } : row))
    );
  };

  const handleSaveAllScores = async () => {
    if (!currentTest) {
      toast.error("Please select a test first");
      return;
    }

    for (const s of studentsList) {
      if (!s.isAbsent && s.marksObtained !== "") {
        if (Number(s.marksObtained) > totalMaxMarks) {
          toast.error(
            `Marks for ${s.name} (${s.marksObtained}) cannot exceed Total Marks (${totalMaxMarks})`
          );
          return;
        }
        if (Number(s.marksObtained) < 0) {
          toast.error(`Marks for ${s.name} cannot be negative`);
          return;
        }
      }
    }

    setIsSaving(true);
    try {
      const payload = studentsList.map((s) => ({
        studentId: s.studentId,
        marksObtained: s.isAbsent ? "0" : String(s.marksObtained === "" ? 0 : s.marksObtained),
        isAbsent: Boolean(s.isAbsent),
        remark: s.isAbsent ? "AB" : s.remark,
        notes: s.notes || undefined,
      }));

      await recordMarksMutation.mutateAsync({
        testId: currentTest.id,
        scores: payload,
      });

      const absentCount = studentsList.filter((s) => s.isAbsent).length;
      const presentCount = studentsList.length - absentCount;
      toast.success(
        `Successfully saved General Test marks for ${studentsList.length} students (${presentCount} Present, ${absentCount} Absent)`
      );

      // Refresh tests to update graded count
      await fetchGeneralTests();
    } catch (err: any) {
      toast.error(err.message || "An error occurred while saving marks");
    } finally {
      setIsSaving(false);
    }
  };

  const startEditTest = (test: TestItem) => {
    setEditingTest(test);
    openEditModal();
  };

  const handleDeleteTest = async (testId: number, testName: string) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${testName}" and all its recorded scores?`
      )
    ) {
      return;
    }

    try {
      const res = await api.tests.delete(testId);
      if (res.success) {
        toast.success("Test deleted successfully");
        if (selectedTestId === testId) {
          setSelectedTestId(null);
          setViewMode("grid");
        }
        await fetchGeneralTests();
      } else {
        toast.error(res.message || "Failed to delete test");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete test");
    }
  };

  // Filter students within the active marksheet
  const filteredStudents = useMemo(() => {
    return studentsList.filter(
      (st) =>
        st.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
        st.rollNo.toLowerCase().includes(studentSearchQuery.toLowerCase())
    );
  }, [studentsList, studentSearchQuery]);

  // Dynamic ranking based on marks obtained
  const rankMap = useMemo(() => {
    const scored = [...studentsList].filter(
      (s) => typeof s.marksObtained === "number" && !s.isAbsent
    );
    scored.sort((a, b) => (Number(b.marksObtained) || 0) - (Number(a.marksObtained) || 0));
    const map = new Map<number, number>();
    scored.forEach((s, idx) => {
      map.set(s.studentId, idx + 1);
    });
    return map;
  }, [studentsList]);

  const scoredCount = studentsList.filter((s) => s.marksObtained !== "" && !s.isAbsent).length;

  return (
    <div className="space-y-6">
      {viewMode === "grid" ? (
        /* ================= MASTER VIEW: MONTH TABS + TEST CARDS ================= */
        <TestCardsCatalog
          tests={tests}
          loading={loadingTests}
          testType="GT"
          title="General Tests Archive (G.T.)"
          subtitle="Month-wise comprehensive tests archive. Click any test card to grade scores or view student marksheets."
          onSelectTest={(testId) => {
            setSelectedTestId(testId);
            setViewMode("sheet");
          }}
          onRefresh={() => fetchGeneralTests()}
          onCreateNew={openCreateModal}
          onEditTest={startEditTest}
          onDeleteTest={handleDeleteTest}
        />
      ) : (
        /* ================= DETAIL VIEW: FOCUS MARKSHEET SPREADSHEET ================= */
        <div className="space-y-6">
          {/* Breadcrumb & Sheet Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="sm"
                variant="flat"
                onPress={() => setViewMode("grid")}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-bold h-9 px-3 text-xs rounded-xl font-heading"
                startContent={<ArrowLeftIcon width={15} height={15} />}
              >
                Back to Tests
              </Button>
              <div>
                <h2 className="text-lg font-bold text-meraki-deep-teal dark:text-white font-heading">
                  {currentTest?.testName}
                </h2>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  📅 {formatDateDMY(currentTest?.testDate)} • {currentTest?.subject} •{" "}
                  {currentTest?.batch}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              {currentTest && (
                <Button
                  size="sm"
                  variant="flat"
                  onPress={() => startEditTest(currentTest)}
                  className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal dark:text-teal-400 font-semibold h-9 px-3 text-xs rounded-xl"
                  startContent={<EditIcon width={13} height={13} />}
                >
                  Edit Test
                </Button>
              )}
              <Button
                size="sm"
                onPress={handleSaveAllScores}
                isLoading={isSaving}
                isDisabled={!currentTest || studentsList.length === 0}
                className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl h-9 px-4 text-xs font-heading"
                startContent={!isSaving && <CheckIcon width={15} height={15} />}
              >
                Save All Scores
              </Button>
            </div>
          </div>

          {/* Test KPI Cards */}
          {currentTest && (
            <Suspense fallback={null}>
              <TestKpiSummaryBar test={currentTest} studentsList={studentsList} />
            </Suspense>
          )}

          {/* Student Search within Test */}
          <div className="w-full sm:w-72">
            <CommonInput
              placeholder="Search students in this test..."
              value={studentSearchQuery}
              onValueChange={setStudentSearchQuery}
              startContent={<SearchIcon className="w-4 h-4 text-meraki-muted dark:text-zinc-400 shrink-0" />}
            />
          </div>

          {/* Desktop Spreadsheet Table & Mobile Card List (Lazy-loaded on demand) */}
          <Suspense fallback={null}>
            <MarksheetTable
              students={filteredStudents}
              totalMaxMarks={totalMaxMarks}
              loading={loadingStudents}
              rankMap={rankMap}
              searchQuery={studentSearchQuery}
              onToggleAbsent={handleToggleAbsent}
              onUpdateRow={handleUpdateRow}
            />

            <MarksheetCardList
              students={filteredStudents}
              totalMaxMarks={totalMaxMarks}
              loading={loadingStudents}
              rankMap={rankMap}
              searchQuery={studentSearchQuery}
              onToggleAbsent={handleToggleAbsent}
              onUpdateRow={handleUpdateRow}
            />
          </Suspense>

          {/* Mobile Sticky Floating Save Bar */}
          {currentTest && studentsList.length > 0 && (
            <div className="fixed bottom-[68px] left-0 right-0 p-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 z-30 flex items-center justify-between gap-3 md:hidden shadow-lg">
              <div className="text-xs">
                <span className="font-bold text-meraki-deep-teal dark:text-white block font-heading">
                  {scoredCount} of {studentsList.length} graded
                </span>
                <span className="text-[10px] text-meraki-muted dark:text-zinc-400">General G.T. Scores</span>
              </div>
              <Button
                size="sm"
                onPress={handleSaveAllScores}
                isLoading={isSaving}
                className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl shadow-xs px-5 h-9 text-xs font-heading"
                startContent={!isSaving && <CheckIcon width={14} height={14} />}
              >
                Save All Scores
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 5. Create General Test Modal */}
      {isCreateOpen && (
        <Suspense fallback={null}>
          <CreateTestModal
            isOpen={isCreateOpen}
            onOpenChange={onCreateOpenChange}
            testType="GT"
            defaultTotalMarks="80"
            onSuccess={(newId) => fetchGeneralTests(newId)}
          />
        </Suspense>
      )}

      {/* 6. Edit General Test Modal */}
      {isEditOpen && (
        <Suspense fallback={null}>
          <EditTestModal
            isOpen={isEditOpen}
            onOpenChange={onEditOpenChange}
            test={editingTest}
            onSuccess={() => fetchGeneralTests(editingTest?.id)}
            onDeleteSuccess={() => {
              if (selectedTestId === editingTest?.id) {
                setSelectedTestId(null);
                setViewMode("grid");
              }
              fetchGeneralTests();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
