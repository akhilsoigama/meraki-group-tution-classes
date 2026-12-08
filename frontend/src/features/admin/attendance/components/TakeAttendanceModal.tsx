import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Chip,
} from "@heroui/react";
import {
  HeroCalendarIcon as Calendar,
  HeroCheckIcon as Check,
  HeroCloseCircleIcon as XCircle,
  HeroInfoIcon as Info,
  HeroCheckCircleIcon as CheckCircle2,
  HeroLoaderIcon as Loader2,
} from "../../../../components/common/HeroIcons";
import { toast } from "sonner";
import {
  useAttendanceQuery,
  useRecordBulkAttendanceMutation,
} from "../attendance.queries";
import {
  AttendanceStatus,
  CLASS_OPTIONS,
  BATCH_OPTIONS,
  StudentAttendanceItem,
  formatDateDMY,
} from "../attendance.types";
import {
  CommonDatePicker,
  CommonSelect,
  CommonInput,
  CommonButton,
  PrimaryActionButton,
  CommonSearchBar,
} from "../../../../components/common";

interface TakeAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialStandard?: string;
  onSuccess?: () => void;
}

export const TakeAttendanceModal: React.FC<TakeAttendanceModalProps> = ({
  isOpen,
  onClose,
  initialStandard = "10th",
  onSuccess,
}) => {
  const todayStr = useMemo(() => new Date().toLocaleDateString("en-CA"), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedClass, setSelectedClass] = useState<string>(
    initialStandard === "ALL" ? "10th" : initialStandard
  );
  const [selectedBatch, setSelectedBatch] = useState<string>("ALL");
  const [selectedSlot, setSelectedSlot] = useState<string>("SLOT_1");
  const [topicCovered, setTopicCovered] = useState<string>("");
  const [searchFilter, setSearchFilter] = useState("");

  useEffect(() => {
    if (initialStandard && initialStandard !== "ALL") {
      setSelectedClass(initialStandard);
    }
  }, [initialStandard]);

  // Fetch student roster & existing records for this date/batch
  const {
    data: existingRecords = [],
    isLoading,
    refetch,
  } = useAttendanceQuery(
    selectedDate,
    selectedBatch !== "ALL" ? selectedBatch : undefined,
    { enabled: isOpen }
  );

  const bulkMutation = useRecordBulkAttendanceMutation();

  const [attendanceMap, setAttendanceMap] = useState<
    Record<number, { status: AttendanceStatus; remark: string }>
  >({});

  // Derive students list
  const students: StudentAttendanceItem[] = useMemo(() => {
    if (!Array.isArray(existingRecords)) return [];
    return existingRecords
      .filter((rec: any) => {
        if (!selectedClass || selectedClass === "ALL") return true;
        const b = rec.currentBatch || rec.batch || "";
        return b.toLowerCase().includes(selectedClass.toLowerCase());
      })
      .map((rec: any) => ({
        id: Number(rec.studentId),
        name: rec.studentName || rec.name || "Student",
        rollNo: rec.rollNo || "—",
        batch: rec.currentBatch || rec.batch || "",
        currentBatch: rec.currentBatch,
        phone: rec.phone || "",
        parentPhone: rec.parentPhone || "",
        email: rec.email || "",
        schoolName: rec.schoolName || "",
        previousMarks: rec.previousMarks || "",
        promotionHistory: Array.isArray(rec.promotionHistory) ? rec.promotionHistory : [],
      }));
  }, [existingRecords, selectedClass]);

  // Check if attendance session already exists on this date for this selection
  const isAlreadyRegistered = useMemo(() => {
    if (!Array.isArray(existingRecords) || existingRecords.length === 0) return false;
    return existingRecords.some((r: any) => {
      const b = r.currentBatch || r.batch || "";
      const matchesClass = !selectedClass || selectedClass === "ALL" || b.toLowerCase().includes(selectedClass.toLowerCase());
      return matchesClass && Boolean(r.status);
    });
  }, [existingRecords, selectedClass]);

  // Initialize attendanceMap: Default to PRESENT if not yet marked
  useEffect(() => {
    if (!Array.isArray(existingRecords) || students.length === 0) return;
    const map: Record<number, { status: AttendanceStatus; remark: string }> = {};

    students.forEach((s) => {
      const match = existingRecords.find(
        (r: any) => Number(r.studentId) === s.id
      );
      if (match && match.status) {
        map[s.id] = {
          status: match.status as AttendanceStatus,
          remark: match.remark || "",
        };
      } else {
        // Fast optimistic default: Mark Present
        map[s.id] = { status: "PRESENT", remark: "" };
      }
    });

    setAttendanceMap(map);
  }, [existingRecords, selectedClass]);

  // Filtered students for quick search inside modal
  const filteredStudents = useMemo(() => {
    if (!searchFilter.trim()) return students;
    const q = searchFilter.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || (s.rollNo || "").toLowerCase().includes(q)
    );
  }, [students, searchFilter]);

  // Real-time KPI counts
  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    students.forEach((s) => {
      const cur = attendanceMap[s.id]?.status || "PRESENT";
      if (cur === "PRESENT") present++;
      else if (cur === "ABSENT") absent++;
      else if (cur === "LATE") late++;
    });
    return { present, absent, late, total: students.length };
  }, [students, attendanceMap]);

  const handleStatusChange = useCallback((studentId: number, status: AttendanceStatus) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        status,
        remark: prev[studentId]?.remark || "",
      },
    }));
  }, []);

  const handleRemarkChange = useCallback((studentId: number, remark: string) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status || "PRESENT",
        remark,
      },
    }));
  }, []);

  const handleMarkAll = useCallback(
    (status: AttendanceStatus) => {
      setAttendanceMap((prev) => {
        const nextMap: Record<number, { status: AttendanceStatus; remark: string }> = {};
        students.forEach((s) => {
          nextMap[s.id] = {
            status,
            remark: prev[s.id]?.remark || "",
          };
        });
        return nextMap;
      });
      toast.success(`All ${students.length} students marked ${status}!`);
    },
    [students]
  );

  const handleSaveAttendance = async () => {
    if (students.length === 0) {
      toast.error("No students to mark attendance for!");
      return;
    }

    const payload = {
      date: selectedDate,
      slot: selectedSlot === "SLOT_1" ? "Slot 1 (3:30 PM – 5:30 PM)" : "Slot 2 (5:30 PM – 7:30 PM)",
      topicCovered: topicCovered.trim() || undefined,
      records: students.map((s) => ({
        studentId: s.id,
        status: attendanceMap[s.id]?.status || "PRESENT",
        remark: attendanceMap[s.id]?.remark || undefined,
      })),
    };

    try {
      await bulkMutation.mutateAsync(payload);
      toast.success(
        `Attendance recorded for ${students.length} students (${counts.present} Present, ${counts.absent} Absent)!`
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to save attendance");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      placement="center"
      size="3xl"
      scrollBehavior="inside"
      classNames={{
        wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
        base: "rounded-2xl border-none bg-white dark:bg-zinc-900 mx-auto my-auto h-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[88dvh] overflow-hidden flex flex-col min-h-0 shadow-2xl",
        header: "shrink-0 border-b border-slate-100 dark:border-zinc-800 px-3.5 py-2.5 sm:px-5 sm:py-3.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
        body: "flex-1 min-h-0 overflow-y-auto overscroll-contain touch-auto p-3 sm:p-5",
        footer: "shrink-0 border-t border-slate-100 dark:border-zinc-800 px-3.5 py-2.5 sm:px-5 sm:py-3 pb-[calc(env(safe-area-inset-bottom)+0.625rem)] sm:pb-3 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs z-20",
        closeButton: "top-2.5 sm:top-3.5 right-2.5 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 shadow-2xs active:scale-95",
      }}
    >
      <ModalContent className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <ModalHeader className="flex flex-row items-center justify-between gap-2 pr-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading truncate">
                Take Daily Attendance
              </h2>
              <p className="text-[11px] sm:text-xs text-meraki-muted font-normal font-mono truncate">
                {formatDateDMY(selectedDate)} • {students.length} Enrolled Students
              </p>
            </div>
          </div>
        </ModalHeader>

        <ModalBody className="p-3 sm:p-5 gap-2.5 sm:gap-3">
          {/* Controls Bar: Standard + Batch side-by-side on mobile; Slot & Date full-width on mobile, 4-col on desktop */}
          <div className="shrink-0 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/40">
            <div className="min-w-0">
              <CommonSelect
                label="Standard / Class"
                value={selectedClass}
                onValueChange={(val) => setSelectedClass(val)}
                options={CLASS_OPTIONS.filter((c) => c.value !== "ALL")}
              />
            </div>

            <div className="min-w-0">
              <CommonSelect
                label="Batch Cycle"
                value={selectedBatch}
                onValueChange={(val) => setSelectedBatch(val)}
                options={BATCH_OPTIONS}
              />
            </div>

            <div className="col-span-2 md:col-span-1 min-w-0">
              <CommonSelect
                label="Class Daily Slot"
                value={selectedSlot}
                onValueChange={(val) => setSelectedSlot(val)}
                options={[
                  { value: "SLOT_1", label: "Slot 1 (3:30 – 5:30 PM)" },
                  { value: "SLOT_2", label: "Slot 2 (5:30 – 7:30 PM)" },
                ]}
              />
            </div>

            <div className="col-span-2 md:col-span-1 min-w-0">
              <CommonDatePicker
                label="Attendance Date"
                value={selectedDate}
                onChange={(val) => setSelectedDate(val)}
              />
            </div>
          </div>

          {/* Today's Topic Covered / Class Diary */}
          <div className="shrink-0 p-2.5 sm:p-3 rounded-2xl bg-teal-50/50 dark:bg-zinc-800/30">
            <CommonInput
              label="Today's Topic Covered (Class Diary)"
              placeholder="e.g. Chapter 4: Quadratic Equations — Ex 4.2 & Word Problems completed"
              value={topicCovered}
              onChange={(e) => setTopicCovered(e.target.value)}
            />
          </div>

          {/* Duplicate Session Notice: Single Daily Session Enforcement */}
          {isAlreadyRegistered && (
            <div className="shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-heading">
              <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>Attendance Already Registered:</strong> A record for {selectedClass} on {formatDateDMY(selectedDate)} exists. Submitting will update the existing session.
              </span>
            </div>
          )}

          {/* Quick Actions & Search Bar */}
          <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex-1 sm:max-w-sm">
              <CommonSearchBar
                size="sm"
                placeholder="Search student or roll no..."
                value={searchFilter}
                onValueChange={setSearchFilter}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <Button
                size="sm"
                variant="flat"
                startContent={<CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                onPress={() => handleMarkAll("PRESENT")}
                className="flex-1 sm:flex-none text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/70 hover:bg-emerald-200/60 dark:bg-emerald-950/60 rounded-xl font-heading shadow-2xs cursor-pointer"
              >
                Mark All Present
              </Button>
              <Button
                size="sm"
                variant="light"
                startContent={<XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                onPress={() => handleMarkAll("ABSENT")}
                className="text-xs font-bold text-rose-600 dark:text-rose-400 rounded-xl cursor-pointer shrink-0"
              >
                All Absent
              </Button>
            </div>
          </div>

          {/* Student Roster List */}
          {isLoading ? (
            <div className="shrink-0 p-8 text-center text-xs text-meraki-muted space-y-2">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-meraki-teal" />
              <p>Loading enrolled students...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="shrink-0 p-8 text-center text-xs text-meraki-muted bg-slate-50 dark:bg-zinc-800/40 rounded-2xl">
              No students found for {selectedClass} on {formatDateDMY(selectedDate)}.
            </div>
          ) : (
            <div className="shrink-0 space-y-2 pb-1">
              {filteredStudents.map((s, idx) => {
                const currentStatus = attendanceMap[s.id]?.status || "PRESENT";
                const currentRemark = attendanceMap[s.id]?.remark || "";

                return (
                  <div
                    key={s.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 sm:p-3 rounded-2xl border transition-all ${
                      currentStatus === "PRESENT"
                        ? "bg-white dark:bg-zinc-800/40 border-slate-200/80 dark:border-zinc-800"
                        : currentStatus === "ABSENT"
                        ? "bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60"
                        : "bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60"
                    }`}
                  >
                    {/* Student Info (Name & Roll No Only) */}
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="w-5 text-right font-mono text-[10px] text-meraki-muted shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-meraki-deep-teal dark:text-white font-heading truncate">
                            {s.name}
                          </span>
                          {s.promotionHistory?.[0] && (
                            <Chip
                              size="sm"
                              variant="flat"
                              className="bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-[10px] font-semibold h-4 px-1"
                            >
                              From {s.promotionHistory[0].fromBatch}
                            </Chip>
                          )}
                        </div>
                        <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-mono">
                          Roll {s.rollNo}
                        </p>
                      </div>
                    </div>

                    {/* Inline Remark + Segmented P / A / L Controls */}
                    <div className="flex flex-row items-center gap-2 w-full sm:w-auto">
                      <div className="flex-1 sm:w-40 min-w-0">
                        <CommonInput
                          placeholder="Remark (optional)..."
                          value={currentRemark}
                          onValueChange={(val) => handleRemarkChange(s.id, val)}
                        />
                      </div>

                      {/* Segmented Pill Group for P / A / L */}
                      <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-zinc-800/90 rounded-xl gap-1 border border-slate-200/80 dark:border-zinc-700/80 shrink-0 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, "PRESENT")}
                          title="Mark Present"
                          className={`w-8 h-8 rounded-lg font-bold font-mono text-xs transition-all cursor-pointer flex items-center justify-center ${
                            currentStatus === "PRESENT"
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                          }`}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, "ABSENT")}
                          title="Mark Absent"
                          className={`w-8 h-8 rounded-lg font-bold font-mono text-xs transition-all cursor-pointer flex items-center justify-center ${
                            currentStatus === "ABSENT"
                              ? "bg-rose-600 text-white shadow-xs"
                              : "text-zinc-500 dark:text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          }`}
                        >
                          A
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, "LATE")}
                          title="Mark Late"
                          className={`w-8 h-8 rounded-lg font-bold font-mono text-xs transition-all cursor-pointer flex items-center justify-center ${
                            currentStatus === "LATE"
                              ? "bg-amber-500 text-white shadow-xs"
                              : "text-zinc-500 dark:text-zinc-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                          }`}
                        >
                          L
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ModalBody>

        <ModalFooter className="flex items-center justify-between sm:justify-end gap-2">
          <CommonButton
            variant="light"
            size="sm"
            onPress={onClose}
          >
            Cancel
          </CommonButton>

          <PrimaryActionButton
            isLoading={bulkMutation.isPending}
            onPress={handleSaveAttendance}
            startIcon={<Check className="w-4 h-4" />}
          >
            {isAlreadyRegistered ? "Update Attendance" : "Save Attendance"}
          </PrimaryActionButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default TakeAttendanceModal;
