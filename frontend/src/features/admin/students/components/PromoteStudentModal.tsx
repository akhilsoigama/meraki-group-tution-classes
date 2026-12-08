import React, { useState, useEffect, useMemo } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Avatar,
  Chip,
} from "@heroui/react";
import {
  HeroGraduationIcon as GraduationCap,
  HeroArrowRightIcon as ArrowRight,
  HeroSparklesIcon as Award,
  HeroAlertCircleIcon as AlertCircle,
  HeroCheckCircleIcon as CheckCircle2,
} from "../../../../components/common/HeroIcons";
import { toast } from "sonner";
import { studentsApi } from "../students.api";
import { StudentItem } from "../students.types";
import { CommonInput, CommonSelect } from "../../../../components/common";

interface PromoteStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentItem | null;
  existingStudents: StudentItem[];
  onSuccess: (updatedStudent: StudentItem) => void;
}

export const PromoteStudentModal: React.FC<PromoteStudentModalProps> = ({
  isOpen,
  onClose,
  student,
  existingStudents,
  onSuccess,
}) => {
  const currentClass = useMemo(() => {
    if (!student) return "10th";
    if (student.className) return student.className;
    if (student.batch?.includes("9th")) return "9th";
    if (student.batch?.includes("11th")) return "11th";
    if (student.batch?.includes("12th")) return "12th";
    return "10th";
  }, [student]);

  // Determine next logical standard
  const defaultTarget = useMemo(() => {
    switch (currentClass) {
      case "9th":
        return "10th";
      case "10th":
        return "11th";
      case "11th":
        return "12th";
      case "12th":
        return "ALUMNI";
      default:
        return "10th";
    }
  }, [currentClass]);

  const defaultCycle = useMemo(() => {
    return student?.batch?.includes("Batch B") ? "Batch B" : "Batch A";
  }, [student]);

  const [targetStandard, setTargetStandard] = useState<string>("10th");
  const [targetBatch, setTargetBatch] = useState<string>("Batch A");
  const [newRollNo, setNewRollNo] = useState<string>("");
  const [previousMarks, setPreviousMarks] = useState<string>("");
  const [remarks, setRemarks] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Re-sync whenever student prop changes
  useEffect(() => {
    if (student && isOpen) {
      setTargetStandard(defaultTarget);
      setTargetBatch(defaultCycle);
      setNewRollNo(student.rollNo || "");
      setPreviousMarks(student.previousMarks || "");
      setRemarks(`Promoted from Class ${currentClass} to Class ${defaultTarget}`);
    }
  }, [student, isOpen, defaultTarget, defaultCycle, currentClass]);

  // Check roll number collision in target batch
  const rollCollision = useMemo(() => {
    if (targetStandard === "ALUMNI") return null;
    const cleanRoll = newRollNo.trim().toLowerCase();
    if (!cleanRoll) return null;

    const targetFormattedBatch = `${targetStandard} (${targetBatch})`.toLowerCase();

    const matched = existingStudents.find(
      (s) =>
        s.id !== student?.id &&
        (s.status || "ACTIVE") === "ACTIVE" &&
        String(s.rollNo).trim().toLowerCase() === cleanRoll &&
        (s.batch?.toLowerCase() === targetFormattedBatch ||
          (s.className?.toLowerCase() === targetStandard.toLowerCase() &&
            s.batch?.toLowerCase().includes(targetBatch.toLowerCase())))
    );

    return matched ? matched.name : null;
  }, [newRollNo, targetStandard, targetBatch, existingStudents, student]);

  const handlePromote = async () => {
    if (!student) return;

    if (targetStandard !== "ALUMNI") {
      if (!newRollNo.trim()) {
        toast.error("Please enter a valid roll number for the new standard");
        return;
      }
      if (rollCollision) {
        toast.error(
          `Roll ${newRollNo} is already assigned to '${rollCollision}' in Class ${targetStandard} (${targetBatch})`
        );
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await studentsApi.promote({
        studentId: Number(student.id),
        targetStandard: targetStandard as any,
        targetBatch,
        newRollNo: newRollNo.trim() || undefined,
        previousMarks: previousMarks.trim() || undefined,
        remarks: remarks.trim() || undefined,
      });

      const updatedStudent: StudentItem = {
        ...student,
        batch:
          targetStandard === "ALUMNI"
            ? student.batch
            : `${targetStandard} (${targetBatch})`,
        className: targetStandard === "ALUMNI" ? student.className : targetStandard,
        rollNo: targetStandard === "ALUMNI" ? student.rollNo : newRollNo.trim(),
        status: targetStandard === "ALUMNI" ? "INACTIVE" : "ACTIVE",
        previousMarks: previousMarks.trim() || student.previousMarks,
      };

      if (targetStandard === "ALUMNI") {
        toast.success(`Marked ${student.name} as Graduated / Alumni!`);
      } else {
        toast.success(
          `Successfully promoted ${student.name} to Class ${targetStandard} (${targetBatch})!`
        );
      }

      onSuccess(updatedStudent);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to promote student");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!student) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      size="lg"
      scrollBehavior="inside"
      classNames={{
        wrapper: "p-2 sm:p-4 overflow-hidden flex items-center justify-center",
        backdrop: "bg-slate-900/60 backdrop-blur-xs",
        base: "border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl max-h-[calc(100dvh-2rem)] sm:max-h-[88dvh] overflow-hidden flex flex-col mx-auto my-auto w-full min-h-0",
        header: "border-b border-slate-100 dark:border-zinc-800 py-3 sm:py-3.5 px-4 sm:px-6 shrink-0 bg-white dark:bg-zinc-900",
        body: "p-4 sm:p-5 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-3.5 touch-auto",
        footer: "border-t border-slate-100 dark:border-zinc-800 py-3 px-4 sm:px-6 shrink-0 bg-slate-50/90 dark:bg-zinc-900",
        closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-800 hover:text-slate-950 dark:text-zinc-100 dark:hover:text-white flex items-center justify-center border border-slate-300 dark:border-zinc-700 shadow-2xs cursor-pointer z-50",
      }}
    >
      <ModalContent>
        {() => (
          <>
            <ModalHeader className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-400 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base sm:text-lg text-meraki-deep-teal dark:text-white">
                  Promote Student
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
                  Academic standard progression & batch re-allocation
                </p>
              </div>
            </ModalHeader>

            <ModalBody>
              {/* Student Summary Card */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={student.photoUrl || undefined}
                    name={student.name || "S"}
                    className="w-10 h-10 text-xs font-bold bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 shrink-0 border border-meraki-teal/20"
                  />
                  <div className="min-w-0">
                    <h4 className="font-heading font-bold text-sm text-meraki-deep-teal dark:text-white truncate">
                      {student.name}
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono truncate">
                      Roll {student.rollNo} • Current: {student.batch}
                    </p>
                  </div>
                </div>

                <Chip
                  size="sm"
                  variant="flat"
                  className="bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 font-heading font-bold text-xs shrink-0"
                >
                  Class {currentClass}
                </Chip>
              </div>

              {/* Visual Progression Banner */}
              <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/40 flex items-center justify-center gap-3 sm:gap-5">
                <div className="flex items-center gap-1.5 font-heading text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  <span>Current:</span>
                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-zinc-800 text-zinc-800 dark:text-white border border-slate-200 dark:border-zinc-700">
                    Class {currentClass}
                  </span>
                </div>

                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xs">
                  <ArrowRight size={13} className="stroke-[2.5]" />
                </div>

                <div className="flex items-center gap-1.5 font-heading text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  <span>Target:</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white shadow-2xs">
                    {targetStandard === "ALUMNI" ? "Alumni / Graduated" : `Class ${targetStandard}`}
                  </span>
                </div>
              </div>

              {/* Target Standard & Batch Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <CommonSelect
                  label="Target Academic Standard"
                  required
                  value={targetStandard}
                  onValueChange={(val) => setTargetStandard(val)}
                  options={[
                    { value: "9th", label: "Class 9th (Foundation)" },
                    { value: "10th", label: "Class 10th (Board Year)" },
                    { value: "11th", label: "Class 11th (Senior Secondary)" },
                    { value: "12th", label: "Class 12th (Board & Entrance)" },
                    { value: "ALUMNI", label: "🎓 Graduated / Alumni (Completed)" },
                  ]}
                />

                {targetStandard !== "ALUMNI" ? (
                  <CommonSelect
                    label="Target Batch Allocation"
                    required
                    value={targetBatch}
                    onValueChange={(val) => setTargetBatch(val)}
                    options={[
                      { value: "Batch A", label: "Batch A (MWF Slot)" },
                      { value: "Batch B", label: "Batch B (TTS Slot)" },
                    ]}
                  />
                ) : (
                  <div className="flex items-center p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 text-purple-800 dark:text-purple-300 text-xs">
                    <CheckCircle2 size={16} className="mr-2 shrink-0 text-purple-600" />
                    <span>Student will be archived with completed status.</span>
                  </div>
                )}
              </div>

              {/* Roll Number & Previous Marks (Only if not Alumni) */}
              {targetStandard !== "ALUMNI" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <CommonInput
                      label="New Roll Number"
                      required
                      placeholder="e.g. 05 or 10-05"
                      value={newRollNo}
                      onChange={(e) => setNewRollNo(e.target.value)}
                      error={
                        rollCollision
                          ? `Roll ${newRollNo} is already assigned to '${rollCollision}' in ${targetStandard} (${targetBatch})`
                          : undefined
                      }
                      helperText="Must be unique in the new batch"
                    />
                  </div>

                  <CommonInput
                    label="Previous Class Marks / GPA"
                    placeholder="e.g. 88.5% or A1 Grade"
                    value={previousMarks}
                    onChange={(e) => setPreviousMarks(e.target.value)}
                    helperText={`Academic record from Class ${currentClass}`}
                  />
                </div>
              )}

              {/* Promotion Remarks */}
              <CommonInput
                label="Promotion Remarks / Note (Optional)"
                placeholder="e.g. Promoted to Class 10th with distinction"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </ModalBody>

            <ModalFooter className="flex items-center justify-between">
              <Button
                size="sm"
                variant="light"
                onPress={onClose}
                disabled={isSubmitting}
                className="font-heading font-medium text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              >
                Cancel
              </Button>

              <Button
                size="sm"
                onPress={handlePromote}
                isLoading={isSubmitting}
                disabled={Boolean(rollCollision) || isSubmitting}
                startContent={!isSubmitting && <Award size={15} />}
                className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-heading font-bold text-xs h-9 px-4 rounded-xl shadow-xs cursor-pointer active:scale-95 transition-transform disabled:opacity-50"
              >
                {targetStandard === "ALUMNI" ? "Confirm Graduation" : "Promote Student"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
