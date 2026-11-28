import React, { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { Activity, Plus } from "@heroui/shared-icons";
import { toast } from "sonner";
import { api } from "../../../../lib/api";
import {
  CommonInput,
  CommonSelect,
  CommonDatePicker,
} from "../../../../components/common";
import { SUBJECT_OPTIONS, BATCH_OPTIONS } from "../marks.types";

export interface CreateTestModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  testType: "CT" | "GT";
  defaultTotalMarks?: string;
  onSuccess: (newTestId?: number) => void;
}

export const CreateTestModal: React.FC<CreateTestModalProps> = ({
  isOpen,
  onOpenChange,
  testType,
  defaultTotalMarks = testType === "CT" ? "25" : "80",
  onSuccess,
}) => {
  const [form, setForm] = useState({
    testName: "",
    chapter: "",
    subject: "Mathematics",
    batch: "Batch A",
    totalMarks: defaultTotalMarks,
    testDate: new Intl.DateTimeFormat("en-CA").format(new Date()),
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (onClose: () => void) => {
    if (!form.testName.trim()) {
      toast.error("Please enter a test title");
      return;
    }
    const marksNum = Number(form.totalMarks);
    if (isNaN(marksNum) || marksNum <= 0) {
      toast.error("Total marks must be a valid positive number");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalTitle = form.chapter.trim()
        ? `${form.testName.trim()} [${form.chapter.trim()}]`
        : form.testName.trim();

      const res = await api.tests.create({
        testName: finalTitle,
        testType,
        subject: form.subject,
        batch: form.batch,
        totalMarks: String(form.totalMarks),
        testDate: form.testDate,
      });

      if (res.success && res.data) {
        toast.success(
          `${testType === "CT" ? "Class Test" : "General Test"} "${res.data.testName}" scheduled successfully!`
        );
        onClose();
        setForm({
          testName: "",
          chapter: "",
          subject: "Mathematics",
          batch: "Batch A",
          totalMarks: defaultTotalMarks,
          testDate: new Intl.DateTimeFormat("en-CA").format(new Date()),
        });
        onSuccess(res.data.id);
      } else {
        toast.error((res as any)?.message || "Failed to schedule test");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule test");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="center"
      size="xl"
      classNames={{
        wrapper: "p-4 sm:p-6",
        base: "max-w-xl mx-auto my-auto max-h-[85vh] rounded-2xl",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-meraki-border dark:border-zinc-800">
              <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
                <Activity fill="currentColor" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                  Schedule New {testType === "CT" ? "Daily Test (C.T.)" : "General Test (G.T.)"}
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal mt-0.5">
                  Create a test entry to record student scores and teacher feedback.
                </p>
              </div>
            </ModalHeader>

            <ModalBody className="px-6 py-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <CommonInput
                  label="Test Title"
                  required
                  placeholder={
                    testType === "CT"
                      ? "e.g. C.T. #13"
                      : "e.g. G.T. #1 Comprehensive"
                  }
                  value={form.testName}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, testName: val }))}
                />

                <CommonInput
                  label="Chapter / Topic Tag"
                  placeholder="e.g. Trigonometry Ex 8.1 - 8.4"
                  value={form.chapter}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, chapter: val }))}
                  helperText="Subject chapter tested in this assessment"
                />
              </div>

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
                  placeholder={defaultTotalMarks}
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

            <ModalFooter className="px-6 py-4 border-t border-meraki-border dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 rounded-b-2xl flex items-center justify-end gap-3">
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
                isLoading={isSubmitting}
                onPress={() => handleSubmit(onClose)}
                className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs font-heading shadow-xs h-9 px-4"
                startContent={!isSubmitting && <Plus fill="currentColor" size={15} />}
              >
                Create & Schedule
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default CreateTestModal;
