import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { EditIcon, DeleteIcon, CheckIcon } from "@heroui/shared-icons";
import { toast } from "sonner";
import { api } from "../../../../lib/api";
import {
  CommonInput,
  CommonSelect,
  CommonDatePicker,
} from "../../../../components/common";
import { TestItem, SUBJECT_OPTIONS, BATCH_OPTIONS } from "../marks.types";

export interface EditTestModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  test: TestItem | null;
  onSuccess: () => void;
  onDeleteSuccess: () => void;
}

export const EditTestModal: React.FC<EditTestModalProps> = ({
  isOpen,
  onOpenChange,
  test,
  onSuccess,
  onDeleteSuccess,
}) => {
  const [form, setForm] = useState({
    testName: "",
    subject: "Mathematics",
    batch: "Batch A",
    totalMarks: "25",
    testDate: "",
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (test) {
      setForm({
        testName: test.testName,
        subject: test.subject,
        batch: test.batch,
        totalMarks: String(test.totalMarks),
        testDate: test.testDate,
      });
    }
  }, [test, isOpen]);

  const handleUpdate = async (onClose: () => void) => {
    if (!test) return;
    if (!form.testName.trim()) {
      toast.error("Test title cannot be empty");
      return;
    }
    const marksNum = Number(form.totalMarks);
    if (isNaN(marksNum) || marksNum <= 0) {
      toast.error("Total marks must be a valid positive number");
      return;
    }

    setIsUpdating(true);
    try {
      const res = await api.tests.update(test.id, {
        testName: form.testName.trim(),
        subject: form.subject,
        batch: form.batch,
        totalMarks: String(form.totalMarks),
        testDate: form.testDate,
      });

      if (res.success) {
        toast.success("Test details updated successfully!");
        onClose();
        onSuccess();
      } else {
        toast.error((res as any)?.message || "Failed to update test");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update test");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (onClose: () => void) => {
    if (!test) return;
    if (
      !window.confirm(
        `Are you sure you want to delete "${test.testName}" and all its recorded scores? This action cannot be undone.`
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await api.tests.delete(test.id);
      if (res.success) {
        toast.success("Test deleted successfully");
        onClose();
        onDeleteSuccess();
      } else {
        toast.error(res.message || "Failed to delete test");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete test");
    } finally {
      setIsDeleting(false);
    }
  };

  if (!test) return null;

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="center"
      size="xl"
      scrollBehavior="inside"
      classNames={{
        wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
        base: "max-w-xl mx-auto my-auto h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[85dvh] rounded-2xl flex flex-col overflow-hidden min-h-0",
        header: "shrink-0 flex items-center gap-3 px-6 pt-5 pb-4 border-b border-meraki-border dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
        body: "flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-5 space-y-5 touch-auto",
        footer: "shrink-0 px-6 py-3.5 border-t border-meraki-border dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-900/90 rounded-b-2xl flex items-center justify-between pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 z-20",
        closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs active:scale-95",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-meraki-border dark:border-zinc-800">
              <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
                <EditIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                  Edit Test Details
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal mt-0.5">
                  Update test title, subject, total marks, or test date.
                </p>
              </div>
            </ModalHeader>

            <ModalBody className="px-6 py-6 space-y-5">
              <CommonInput
                label="Test Title"
                required
                placeholder="e.g. C.T. #13 - Trigonometry"
                value={form.testName}
                onValueChange={(val) => setForm((prev) => ({ ...prev, testName: val }))}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <CommonSelect
                  label="Subject"
                  required
                  value={form.subject}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, subject: val }))}
                  options={SUBJECT_OPTIONS.map((sub) => ({ value: sub, label: sub }))}
                />

                <CommonSelect
                  label="Batch"
                  required
                  value={form.batch}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, batch: val }))}
                  options={BATCH_OPTIONS.map((b) => ({ value: b.key, label: b.label }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <CommonInput
                  label="Total Marks"
                  required
                  type="number"
                  placeholder="25"
                  value={form.totalMarks}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, totalMarks: val }))}
                />

                <CommonDatePicker
                  label="Test Date"
                  required
                  value={form.testDate}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, testDate: val }))}
                />
              </div>
            </ModalBody>

            <ModalFooter className="px-6 py-4 border-t border-meraki-border dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 rounded-b-2xl flex items-center justify-between">
              <Button
                size="sm"
                variant="light"
                color="danger"
                isLoading={isDeleting}
                startContent={!isDeleting && <DeleteIcon width={13} height={13} />}
                onPress={() => handleDelete(onClose)}
                className="rounded-xl font-semibold text-xs text-rose-600"
              >
                Delete Test
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="flat"
                  onPress={onClose}
                  className="rounded-xl font-semibold text-xs"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  isLoading={isUpdating}
                  startContent={!isUpdating && <CheckIcon className="w-4 h-4" />}
                  onPress={() => handleUpdate(onClose)}
                  className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs font-heading shadow-xs h-9 px-4"
                >
                  Save Changes
                </Button>
              </div>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default EditTestModal;
