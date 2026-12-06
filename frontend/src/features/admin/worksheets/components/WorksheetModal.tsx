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
  AddNoteBulkIcon,
  EditIcon,
  TagUser,
  CheckIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import {
  useCreateWorksheetMutation,
  useUpdateWorksheetMutation,
} from "../worksheets.queries";
import { worksheetFormSchema } from "../worksheets.schema";
import {
  CommonInput,
  CommonSelect,
  CommonFileDropzone,
} from "../../../../components/common";
import { WorksheetItem } from "@meraki/shared";

interface WorksheetModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  worksheet?: WorksheetItem | null;
  onSuccess?: () => void;
}

export const WorksheetModal: React.FC<WorksheetModalProps> = ({
  isOpen,
  onOpenChange,
  worksheet,
  onSuccess,
}) => {
  const isEdit = Boolean(worksheet?.id);
  const createMutation = useCreateWorksheetMutation();
  const updateMutation = useUpdateWorksheetMutation();

  const [className, setClassName] = useState("10th");
  const [chapter, setChapter] = useState("");
  const [title, setTitle] = useState("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (worksheet) {
      setClassName(worksheet.className || "10th");
      setChapter(worksheet.chapter || "");
      setTitle(worksheet.title || "");
      setFileUrl(worksheet.fileUrl || "");
      setFileSize(worksheet.fileSize || "");
    } else {
      setClassName("10th");
      setChapter("");
      setTitle("");
      setFileUrl("");
      setFileSize("");
    }
    setSelectedFile(null);
    setErrors({});
  }, [worksheet, isOpen]);

  const onClose = () => onOpenChange(false);

  const handleDropzoneChange = (file: File | null) => {
    setSelectedFile(file);
    if (!file) {
      if (!isEdit) {
        setFileUrl("");
        setFileSize("");
      }
      return;
    }
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1) + " MB";
    setFileSize(sizeInMb);

    const reader = new FileReader();
    reader.onload = () => {
      setFileUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setErrors({});
    const parseResult = worksheetFormSchema.safeParse({
      className,
      chapter,
      title,
    });

    if (!parseResult.success) {
      const errs: Record<string, string> = {};
      parseResult.error.errors.forEach((e) => {
        if (e.path[0]) errs[String(e.path[0])] = e.message;
      });
      setErrors(errs);
      toast.error(parseResult.error.errors[0]?.message || "Please fix validation errors");
      return;
    }

    const payload = {
      className: parseResult.data.className,
      chapter: parseResult.data.chapter,
      title: parseResult.data.title,
      fileUrl: fileUrl || (isEdit ? worksheet?.fileUrl : undefined),
      fileSize: fileSize || (isEdit ? worksheet?.fileSize : undefined),
    };

    try {
      if (isEdit && worksheet?.id) {
        await updateMutation.mutateAsync({ id: Number(worksheet.id), data: payload });
        toast.success("Worksheet updated successfully!");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Worksheet PDF uploaded successfully!");
      }
      onClose();
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.message || `Failed to ${isEdit ? "update" : "upload"} worksheet`);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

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
              {isEdit ? <EditIcon className="w-4 h-4" /> : <AddNoteBulkIcon className="w-4 h-4" />}
            </div>
            <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
              {isEdit ? "Edit Worksheet" : "Upload Worksheet PDF"}
            </h2>
          </div>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal">
            {isEdit
              ? "Update target class, chapter, title or replace PDF document."
              : "Add chapter practice questions and numerical sheet to student portal."}
          </p>
        </ModalHeader>

        <ModalBody className="gap-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CommonSelect
              label="Target Class"
              required
              placeholder="Select Class"
              value={className}
              onValueChange={setClassName}
              startContent={<TagUser size={15} className="text-meraki-teal shrink-0" />}
              options={[
                { value: "9th", label: "Class 9th" },
                { value: "10th", label: "Class 10th" },
                { value: "11th", label: "Class 11th" },
                { value: "12th", label: "Class 12th" },
              ]}
            />

            <CommonInput
              label="Chapter Name"
              required
              placeholder="e.g. Ch 1: Real Numbers"
              value={chapter}
              onValueChange={(val) => {
                setChapter(val);
                if (errors.chapter) setErrors({ ...errors, chapter: undefined as any });
              }}
              error={errors.chapter}
              startContent={<AddNoteBulkIcon width={15} height={15} fill="currentColor" className={errors.chapter ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
            />
          </div>

          <CommonInput
            label="Worksheet Title"
            required
            placeholder="e.g. Exercise 1.1 to 1.4 Practice & Numericals"
            value={title}
            onValueChange={(val) => {
              setTitle(val);
              if (errors.title) setErrors({ ...errors, title: undefined as any });
            }}
            error={errors.title}
            startContent={<NewFile size={15} className={errors.title ? "text-rose-500" : "text-meraki-muted dark:text-zinc-400"} />}
          />

          <CommonFileDropzone
            label="Worksheet PDF Document (Practice Questions)"
            required
            value={selectedFile}
            currentFileUrl={fileUrl || worksheet?.fileUrl}
            onFileChange={handleDropzoneChange}
            helperText="Max 15MB • PDF"
            accept={{ "application/pdf": [".pdf"] }}
          />
        </ModalBody>

        <ModalFooter className="flex items-center justify-between sm:justify-end gap-2">
          <Button variant="light" size="sm" onPress={onClose} className="rounded-xl font-semibold text-meraki-muted">
            Cancel
          </Button>
          <Button
            className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs h-9 px-5 font-heading"
            size="sm"
            isLoading={isSubmitting}
            onPress={handleSubmit}
            startContent={!isSubmitting && <CheckIcon width={15} height={15} />}
          >
            {isEdit ? "Update Worksheet" : "Upload Worksheet"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default WorksheetModal;
