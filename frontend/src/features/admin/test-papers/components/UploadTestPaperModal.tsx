import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import {
  NewFile,
  TagUser,
  CopyDocumentBulkIcon,
  AddNoteBulkIcon,
  ClockCircleLinearIcon,
  CheckIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import {
  CommonInput,
  CommonSelect,
  CommonFileDropzone,
  CommonDatePicker,
} from "../../../../components/common";
import { useCreateTestPaperMutation } from "../test-papers.queries";
import { createTestPaperSchema } from "../test-papers.schema";

interface UploadTestPaperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CLASS_OPTIONS = [
  { value: "9th", label: "Class 9th" },
  { value: "10th", label: "Class 10th" },
  { value: "11th", label: "Class 11th" },
  { value: "12th", label: "Class 12th" },
];

const TEST_TYPE_OPTIONS = [
  { value: "CT", label: "Daily Class Test (C.T.)" },
  { value: "GT", label: "Grand Test / Mock Exam (G.T.)" },
];

export const UploadTestPaperModal: React.FC<UploadTestPaperModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [testTitle, setTestTitle] = useState("");
  const [testType, setTestType] = useState<"CT" | "GT">("CT");
  const [className, setClassName] = useState("10th");
  const [subject, setSubject] = useState("");
  const [totalMarks, setTotalMarks] = useState<number | string>("");
  const [durationMinutes, setDurationMinutes] = useState<number | string>("");
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split("T")[0]);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateTestPaperMutation();

  useEffect(() => {
    if (isOpen) {
      setTestTitle("");
      setTestType("CT");
      setClassName("10th");
      setSubject("");
      setTotalMarks("");
      setDurationMinutes("");
      setScheduledDate(new Date().toISOString().split("T")[0]);
      setFileUrl("");
      setSelectedFile(null);
      setErrors({});
    }
  }, [isOpen]);

  const handleDropzoneChange = (file: File | null) => {
    setSelectedFile(file);
    if (!file) {
      setFileUrl("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFileUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setErrors({});
    const numMarks = Number(totalMarks);
    const numDuration = Number(durationMinutes);

    const validation = createTestPaperSchema.safeParse({
      testTitle,
      testType,
      className,
      subject,
      totalMarks: numMarks,
      durationMinutes: numDuration,
      scheduledDate,
      fileUrl: fileUrl || undefined,
    });

    if (!validation.success) {
      const errMap: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        if (err.path[0]) errMap[err.path[0] as string] = err.message;
      });
      setErrors(errMap);
      toast.error(validation.error.errors[0]?.message || "Please fix validation errors");
      return;
    }

    try {
      await createMutation.mutateAsync({
        testTitle: testTitle.trim(),
        testType,
        className,
        subject: subject.trim(),
        totalMarks: numMarks,
        durationMinutes: numDuration,
        scheduledDate,
        fileUrl: fileUrl || undefined,
      });
      onClose();
    } catch {
      // Toast handled by mutation
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      placement="center"
      size="lg"
      scrollBehavior="inside"
      classNames={{
        wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
        base: "rounded-2xl border border-meraki-border dark:border-zinc-800 bg-meraki-surface dark:bg-zinc-900 mx-auto my-auto h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[85dvh] overflow-hidden flex flex-col min-h-0",
        header: "shrink-0 border-b border-meraki-border dark:border-zinc-800 pb-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
        body: "flex-1 min-h-0 overflow-y-auto overscroll-contain py-4 space-y-4 touch-auto",
        footer: "shrink-0 border-t border-meraki-border dark:border-zinc-800 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs z-20",
        closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs active:scale-95",
      }}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 flex items-center justify-center">
              <NewFile className="w-4 h-4" />
            </div>
            <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
              Upload Question Paper
            </h2>
          </div>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal">
            Official class tests & grand test exam papers for student portal.
          </p>
        </ModalHeader>

        <ModalBody className="gap-4 py-4">
          <CommonInput
            label="Test Title"
            required
            placeholder="e.g. C.T. #12 - Electrostatics & Capacitance"
            value={testTitle}
            onValueChange={(val) => {
              setTestTitle(val);
              if (errors.testTitle) setErrors({ ...errors, testTitle: undefined as any });
            }}
            error={errors.testTitle}
            startContent={<NewFile size={15} className={errors.testTitle ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CommonSelect
              label="Target Class"
              required
              placeholder="Select Class"
              value={className}
              onValueChange={setClassName}
              startContent={<TagUser size={15} className="text-meraki-teal shrink-0" />}
              options={CLASS_OPTIONS}
            />

            <CommonSelect
              label="Evaluation Type"
              required
              placeholder="Select Evaluation Type"
              value={testType}
              onValueChange={(val) => setTestType(val as any)}
              startContent={<CopyDocumentBulkIcon width={15} height={15} fill="currentColor" className="text-meraki-teal shrink-0" />}
              options={TEST_TYPE_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <CommonInput
              label="Subject"
              required
              placeholder="e.g. Mathematics"
              value={subject}
              onValueChange={(val) => {
                setSubject(val);
                if (errors.subject) setErrors({ ...errors, subject: undefined as any });
              }}
              error={errors.subject}
              startContent={<AddNoteBulkIcon width={15} height={15} fill="currentColor" className={errors.subject ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
            />

            <CommonInput
              label="Total Marks"
              required
              placeholder="e.g. 25"
              type="number"
              value={totalMarks === "" ? "" : String(totalMarks)}
              onValueChange={(val) => {
                setTotalMarks(val === "" ? "" : Number(val));
                if (errors.totalMarks) setErrors({ ...errors, totalMarks: undefined as any });
              }}
              min={10}
              max={100}
              error={errors.totalMarks}
              startContent={<NewFile width={15} height={15} fill="currentColor" className={errors.totalMarks ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
            />

            <CommonInput
              label="Duration (Mins)"
              required
              placeholder="e.g. 45"
              type="number"
              value={durationMinutes === "" ? "" : String(durationMinutes)}
              onValueChange={(val) => {
                setDurationMinutes(val === "" ? "" : Number(val));
                if (errors.durationMinutes) setErrors({ ...errors, durationMinutes: undefined as any });
              }}
              min={15}
              max={300}
              error={errors.durationMinutes}
              startContent={<ClockCircleLinearIcon width={15} height={15} className={errors.durationMinutes ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
            />
          </div>

          <CommonDatePicker
            label="Scheduled Date"
            required
            value={scheduledDate}
            onValueChange={setScheduledDate}
          />

          {/* Question Paper File Dropzone using CommonFileDropzone */}
          <CommonFileDropzone
            label="Attach Question Paper PDF (Optional)"
            value={selectedFile}
            onFileChange={handleDropzoneChange}
            helperText="Max 20MB • PDF, JPG, PNG"
            accept={{
              "application/pdf": [".pdf"],
              "image/*": [".jpg", ".jpeg", ".png"],
            }}
          />
        </ModalBody>

        <ModalFooter className="flex items-center justify-between sm:justify-end gap-2">
          <Button variant="light" size="sm" onPress={onClose} className="rounded-xl font-semibold text-meraki-muted">
            Cancel
          </Button>
          <Button
            className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs h-9 px-5 font-heading"
            size="sm"
            isLoading={createMutation.isPending}
            onPress={handleSubmit}
            startContent={!createMutation.isPending && <CheckIcon width={15} height={15} />}
          >
            Publish Question Paper
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default UploadTestPaperModal;
