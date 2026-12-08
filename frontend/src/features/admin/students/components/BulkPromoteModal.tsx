import React, { useEffect, useMemo, useState } from "react";
import { Avatar, Button, Checkbox, Chip } from "@heroui/react";
import {
  HeroGraduationIcon as GraduationCap,
  HeroArrowRightIcon as ArrowRight,
  HeroUsersIcon as Users,
  HeroCheckCircleIcon as CheckCircle2,
  HeroWarningIcon as AlertTriangle,
} from "../../../../components/common/HeroIcons";
import { toast } from "sonner";
import { studentsApi } from "../students.api";
import { StudentItem } from "../students.types";
import {
  CommonInput,
  CommonModal,
  CommonSelect,
} from "../../../../components/common";

type SourceStd = "9th" | "10th" | "11th" | "12th";
type TargetStd = "9th" | "10th" | "11th" | "12th" | "ALUMNI";
type BatchMode = "KEEP" | "Batch A" | "Batch B";

interface BulkPromoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentItem[];
  initialStandard?: string;
  onSuccess: () => void;
}

const NEXT_STANDARD_MAP: Record<SourceStd, TargetStd> = {
  "9th": "10th",
  "10th": "11th",
  "11th": "12th",
  "12th": "ALUMNI",
};

function resolveStudentStandard(student: StudentItem): SourceStd {
  const cls = String(student.className || "").toLowerCase();
  const batch = String(student.batch || "").toLowerCase();
  if (cls === "9th" || batch.includes("9th")) return "9th";
  if (cls === "11th" || batch.includes("11th")) return "11th";
  if (cls === "12th" || batch.includes("12th")) return "12th";
  return "10th";
}

export const BulkPromoteModal: React.FC<BulkPromoteModalProps> = ({
  isOpen,
  onClose,
  students,
  initialStandard,
  onSuccess,
}) => {
  const [sourceStandard, setSourceStandard] = useState<SourceStd>("9th");
  const [sourceBatchFilter, setSourceBatchFilter] = useState<"ALL" | "Batch A" | "Batch B">("ALL");
  const [targetStandard, setTargetStandard] = useState<TargetStd>("10th");
  const [targetBatchMode, setTargetBatchMode] = useState<BatchMode>("KEEP");
  const [remarks, setRemarks] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine sensible initial standard when modal opens
  useEffect(() => {
    if (!isOpen) return;
    const validInitial =
      initialStandard === "9th" ||
      initialStandard === "10th" ||
      initialStandard === "11th" ||
      initialStandard === "12th"
        ? (initialStandard as SourceStd)
        : undefined;

    const firstWithActive = (["9th", "10th", "11th", "12th"] as SourceStd[]).find((std) =>
      students.some(
        (s) =>
          (s.status || "ACTIVE").toUpperCase() === "ACTIVE" &&
          resolveStudentStandard(s) === std
      )
    );

    const chosenSource = validInitial || firstWithActive || "9th";
    const chosenTarget = NEXT_STANDARD_MAP[chosenSource];

    setSourceStandard(chosenSource);
    setSourceBatchFilter("ALL");
    setTargetStandard(chosenTarget);
    setTargetBatchMode("KEEP");
    setRemarks(
      chosenTarget === "ALUMNI"
        ? `Graduated from Class ${chosenSource}`
        : `Annual promotion: Class ${chosenSource} to Class ${chosenTarget}`
    );
  }, [isOpen, initialStandard, students]);

  const handleSourceStandardChange = (val: string) => {
    const nextSource = (val as SourceStd) || "9th";
    const nextTarget = NEXT_STANDARD_MAP[nextSource];
    setSourceStandard(nextSource);
    setTargetStandard(nextTarget);
    setRemarks(
      nextTarget === "ALUMNI"
        ? `Graduated from Class ${nextSource}`
        : `Annual promotion: Class ${nextSource} to Class ${nextTarget}`
    );
  };

  // Eligible active students in selected standard (+ optional batch filter)
  const eligibleStudents = useMemo(() => {
    return students.filter((s) => {
      if ((s.status || "ACTIVE").toUpperCase() !== "ACTIVE") return false;
      if (resolveStudentStandard(s) !== sourceStandard) return false;
      if (sourceBatchFilter !== "ALL") {
        return String(s.batch || "").includes(sourceBatchFilter);
      }
      return true;
    });
  }, [students, sourceStandard, sourceBatchFilter]);

  // Auto-select all eligible students when source filter changes
  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds(eligibleStudents.map((s) => Number(s.id)));
  }, [isOpen, eligibleStudents]);

  const toggleStudent = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => setSelectedIds(eligibleStudents.map((s) => Number(s.id)));
  const clearAll = () => setSelectedIds([]);

  const handleBulkPromote = async () => {
    if (sourceStandard === targetStandard) {
      toast.error("Source and target standards cannot be the same.");
      return;
    }
    if (selectedIds.length === 0) {
      toast.error("Please select at least one active student to promote.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await studentsApi.promoteBulk({
        sourceStandard,
        targetStandard,
        targetBatchMode,
        studentIds: selectedIds,
        remarks: remarks.trim() || undefined,
      });

      const count = res.data.promotedCount;
      toast.success(
        targetStandard === "ALUMNI"
          ? `Marked ${count} student${count > 1 ? "s" : ""} from Class ${sourceStandard} as Alumni!`
          : `Promoted ${count} student${count > 1 ? "s" : ""} from Class ${sourceStandard} to Class ${targetStandard}!`
      );
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bulk promotion failed.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title="Promote All Students (Standard-Wise)"
      subtitle="Move an entire class to the next academic standard or Alumni"
      icon={<GraduationCap className="w-5 h-5" />}
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <Button
            type="button"
            variant="light"
            onPress={onClose}
            className="rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300"
          >
            Cancel
          </Button>
          <Button
            type="button"
            isLoading={isSubmitting}
            isDisabled={selectedIds.length === 0 || sourceStandard === targetStandard}
            onPress={handleBulkPromote}
            startContent={!isSubmitting && <CheckCircle2 className="w-4 h-4" />}
            className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs h-10 px-5 shadow-xs font-heading"
          >
            {targetStandard === "ALUMNI"
              ? `Graduate ${selectedIds.length} Student${selectedIds.length === 1 ? "" : "s"}`
              : `Promote ${selectedIds.length} Student${selectedIds.length === 1 ? "" : "s"}`}
          </Button>
        </div>
      }
    >
      {/* Visual Flow Banner */}
      <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/40 flex items-center justify-center gap-3 sm:gap-5">
        <div className="flex items-center gap-1.5 font-heading text-xs font-bold text-zinc-700 dark:text-zinc-200">
          <span>From:</span>
          <span className="px-2.5 py-0.5 rounded-md bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
            Class {sourceStandard}
          </span>
        </div>

        <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xs shrink-0">
          <ArrowRight size={13} className="stroke-[2.5]" />
        </div>

        <div className="flex items-center gap-1.5 font-heading text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <span>To:</span>
          <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white shadow-2xs">
            {targetStandard === "ALUMNI" ? "Alumni / Graduated" : `Class ${targetStandard}`}
          </span>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <CommonSelect
          label="Source Standard (From)"
          required
          value={sourceStandard}
          onValueChange={handleSourceStandardChange}
          options={[
            { value: "9th", label: "Class 9th" },
            { value: "10th", label: "Class 10th" },
            { value: "11th", label: "Class 11th" },
            { value: "12th", label: "Class 12th" },
          ]}
        />

        <CommonSelect
          label="Filter Source Batch"
          value={sourceBatchFilter}
          onValueChange={(val) => setSourceBatchFilter(val as any)}
          options={[
            { value: "ALL", label: "All Batches (Batch A & B)" },
            { value: "Batch A", label: "Only Batch A (MWF)" },
            { value: "Batch B", label: "Only Batch B (TTS)" },
          ]}
        />

        <CommonSelect
          label="Target Standard (To)"
          required
          value={targetStandard}
          onValueChange={(val) => setTargetStandard(val as TargetStd)}
          options={[
            { value: "9th", label: "Class 9th" },
            { value: "10th", label: "Class 10th" },
            { value: "11th", label: "Class 11th" },
            { value: "12th", label: "Class 12th" },
            { value: "ALUMNI", label: "Graduated / Alumni" },
          ]}
        />

        {targetStandard !== "ALUMNI" ? (
          <CommonSelect
            label="Target Batch Assignment"
            required
            value={targetBatchMode}
            onValueChange={(val) => setTargetBatchMode(val as BatchMode)}
            options={[
              { value: "KEEP", label: "Keep Same Batch (A→A, B→B)" },
              { value: "Batch A", label: "Move All to Batch A (MWF)" },
              { value: "Batch B", label: "Move All to Batch B (TTS)" },
            ]}
          />
        ) : (
          <div className="flex items-center p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 text-purple-800 dark:text-purple-300 text-xs">
            <CheckCircle2 size={16} className="mr-2 shrink-0 text-purple-600" />
            <span>Selected 12th students will be archived as Alumni.</span>
          </div>
        )}
      </div>

      <CommonInput
        label="Promotion Remarks (Optional)"
        placeholder="e.g. Academic Session 2026-27 Promotion"
        value={remarks}
        onValueChange={setRemarks}
      />

      {/* Tip for Top-Down Roll Safety */}
      <div className="rounded-xl p-2.5 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-[11px] text-amber-800 dark:text-amber-200 flex items-start gap-2">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          Tip: Promote upper standards first (<strong>12th → Alumni</strong>, then <strong>11th → 12th</strong>, <strong>10th → 11th</strong>, <strong>9th → 10th</strong>) so existing roll numbers do not collide.
        </span>
      </div>

      {/* Eligible Students Checklist */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-meraki-deep-teal dark:text-white font-heading">
            <Users className="w-4 h-4 text-meraki-teal" />
            <span>
              Active Students in Class {sourceStandard} ({selectedIds.length}/{eligibleStudents.length} selected)
            </span>
          </div>
          {eligibleStudents.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={selectAll}
                className="font-bold text-meraki-teal hover:underline cursor-pointer"
              >
                Select All
              </button>
              <span className="text-zinc-300 dark:text-zinc-700">|</span>
              <button
                type="button"
                onClick={clearAll}
                className="font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {eligibleStudents.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400">
            No active students found in Class {sourceStandard}
            {sourceBatchFilter !== "ALL" ? ` (${sourceBatchFilter})` : ""}.
          </div>
        ) : (
          <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200/80 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800/80 bg-slate-50/40 dark:bg-zinc-950/30">
            {eligibleStudents.map((st) => {
              const idNum = Number(st.id);
              const isChecked = selectedIds.includes(idNum);
              const targetCycle =
                targetBatchMode === "KEEP"
                  ? String(st.batch || "").includes("Batch B")
                    ? "Batch B"
                    : "Batch A"
                  : targetBatchMode;
              const nextBatchLabel =
                targetStandard === "ALUMNI"
                  ? "Alumni"
                  : `${targetStandard} (${targetCycle})`;

              return (
                <label
                  key={idNum}
                  className="flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-slate-100/70 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Checkbox
                      size="sm"
                      isSelected={isChecked}
                      onValueChange={() => toggleStudent(idNum)}
                    />
                    <Avatar
                      src={st.photoUrl || undefined}
                      name={st.name?.charAt(0) || "S"}
                      size="sm"
                      className="w-7 h-7 text-[10px] font-bold bg-meraki-teal/15 text-meraki-teal shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 dark:text-white truncate font-heading">
                        {st.name}
                      </p>
                      <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                        Roll {st.rollNo} • {st.batch}
                      </p>
                    </div>
                  </div>
                  <Chip
                    size="sm"
                    variant="flat"
                    className="text-[10px] font-mono font-bold bg-meraki-teal/10 text-meraki-teal dark:text-teal-300 shrink-0"
                  >
                    → {nextBatchLabel}
                  </Chip>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </CommonModal>
  );
};

export default BulkPromoteModal;
