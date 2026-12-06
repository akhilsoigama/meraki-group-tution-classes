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
  AddNoteBulkIcon,
  TagUser,
  NewFile,
  CopyDocumentBulkIcon,
  CheckIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import {
  CommonInput,
  CommonSelect,
  CommonFileDropzone,
} from "../../../../components/common";
import { useCreateRevisionMutation } from "../revision.queries";
import { createRevisionSchema } from "../revision.schema";

interface UploadRevisionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CLASS_OPTIONS = [
  { value: "9th", label: "Class 9th" },
  { value: "10th", label: "Class 10th" },
  { value: "11th", label: "Class 11th" },
  { value: "12th", label: "Class 12th" },
];

const TYPE_OPTIONS = [
  { value: "FORMULA_SHEET", label: "Formula Sheet" },
  { value: "MIND_MAP", label: "Mind Map" },
  { value: "SUMMARY", label: "Summary & Quick Notes" },
];

export const UploadRevisionModal: React.FC<UploadRevisionModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [title, setTitle] = useState("");
  const [className, setClassName] = useState("10th");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState<"FORMULA_SHEET" | "MIND_MAP" | "SUMMARY">("FORMULA_SHEET");
  const [pages, setPages] = useState<number | string>("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateRevisionMutation();

  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setClassName("10th");
      setSubject("");
      setType("FORMULA_SHEET");
      setPages("");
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
    const numPages = Number(pages) || 1;

    const validation = createRevisionSchema.safeParse({
      title,
      className,
      subject,
      type,
      pages: numPages,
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
        title: title.trim(),
        className,
        subject: subject.trim(),
        type,
        pages: numPages,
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
              <AddNoteBulkIcon className="w-4 h-4" />
            </div>
            <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
              Upload Revision Material
            </h2>
          </div>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal">
            Formula sheets, mind maps & high-yield revision summaries for student portal.
          </p>
        </ModalHeader>

        <ModalBody className="gap-4 py-4">
          <CommonInput
            label="Material Title"
            required
            placeholder="e.g. Complete Trigonometry Formula Cheat Sheet"
            value={title}
            onValueChange={(val) => {
              setTitle(val);
              if (errors.title) setErrors({ ...errors, title: undefined as any });
            }}
            error={errors.title}
            startContent={<NewFile size={15} className={errors.title ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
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
              label="Resource Type"
              required
              placeholder="Select Type"
              value={type}
              onValueChange={(val) => setType(val as any)}
              startContent={<CopyDocumentBulkIcon width={15} height={15} fill="currentColor" className="text-meraki-teal shrink-0" />}
              options={TYPE_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              label="Number of Pages"
              placeholder="e.g. 3"
              type="number"
              value={pages === "" ? "" : String(pages)}
              onValueChange={(val) => setPages(val === "" ? "" : Number(val))}
              min={1}
              max={50}
              startContent={<NewFile size={15} className="text-meraki-muted dark:text-zinc-400" />}
            />
          </div>

          {/* Document File Uploader using CommonFileDropzone */}
          <CommonFileDropzone
            label="Attach Document / PDF / Image (Optional)"
            value={selectedFile}
            onFileChange={handleDropzoneChange}
            helperText="Max 15MB • PDF, JPG, PNG"
            accept={{
              "application/pdf": [".pdf"],
              "image/*": [".jpg", ".jpeg", ".png", ".webp"],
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
            Publish Material
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default UploadRevisionModal;
