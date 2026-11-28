import React, { useCallback } from "react";
import { useDropzone, DropzoneOptions } from "react-dropzone";
import { AddNoteBulkIcon, NewFile, SuccessIcon, CloseIcon, InfoCircleIcon } from "@heroui/shared-icons";
import { Chip, Button } from "@heroui/react";
import { toast } from "sonner";

export interface CommonFileDropzoneProps {
  label?: string;
  required?: boolean;
  helperText?: string;
  accept?: DropzoneOptions["accept"];
  maxSize?: number; // In bytes (default 15MB)
  value?: File | null;
  currentFileUrl?: string | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
  className?: string;
}

export const CommonFileDropzone: React.FC<CommonFileDropzoneProps> = ({
  label,
  required = false,
  helperText,
  accept = {
    "application/pdf": [".pdf"],
    "image/*": [".jpg", ".jpeg", ".png", ".webp"],
  },
  maxSize = 15 * 1024 * 1024, // 15MB default
  value,
  currentFileUrl,
  onFileChange,
  disabled = false,
  className = "",
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: any[]) => {
      if (fileRejections.length > 0) {
        const error = fileRejections[0]?.errors[0];
        if (error?.code === "file-too-large") {
          toast.error(`File is too large. Max limit is ${(maxSize / (1024 * 1024)).toFixed(0)}MB.`);
        } else if (error?.code === "file-invalid-type") {
          toast.error("Invalid file format. Please upload a supported file.");
        } else {
          toast.error(error?.message || "File upload failed.");
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const selected = acceptedFiles[0];
        onFileChange(selected);
        toast.success(`Selected: ${selected.name} (${(selected.size / (1024 * 1024)).toFixed(1)} MB)`);
      }
    },
    [maxSize, onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
    disabled,
  });

  const formatFileSize = (bytes: number) => {
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${(bytes / 1024).toFixed(0)} KB`;
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span>{label}</span>
            {required && <span className="text-rose-500 font-bold">*</span>}
          </div>
          {helperText && (
            <span className="text-[10px] text-meraki-muted dark:text-zinc-400 font-normal font-sans">
              {helperText}
            </span>
          )}
        </label>
      )}

      {/* Selected File State */}
      {value ? (
        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-teal-300 dark:border-teal-700/80 shadow-xs">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-meraki-teal flex items-center justify-center shrink-0 border border-teal-200/50 dark:border-teal-800/40">
              <NewFile fill="currentColor" className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-meraki-deep-teal dark:text-white truncate">
                {value.name}
              </p>
              <p className="text-[10px] text-teal-600 dark:text-teal-400 font-mono mt-0.5">
                {formatFileSize(value.size)} • Ready to upload
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Chip size="sm" variant="flat" color="success" startContent={<SuccessIcon fill="currentColor" width={12} height={12} />} className="text-[10px] font-bold">
              Selected
            </Chip>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              onPress={() => onFileChange(null)}
              className="text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 h-8 w-8 min-w-8 rounded-xl"
              title="Remove File"
            >
              <CloseIcon width={15} height={15} />
            </Button>
          </div>
        </div>
      ) : currentFileUrl ? (
        /* Existing Attached File on Server */
        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-teal-50/50 dark:bg-teal-950/30 border border-teal-200/60 dark:border-teal-900/40 shadow-xs">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center shrink-0">
              <NewFile fill="currentColor" className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-meraki-deep-teal dark:text-white truncate">
                Current File Attached
              </p>
              <p className="text-[10px] text-teal-600 dark:text-teal-400 mt-0.5">
                Drop or click below to replace with a new file
              </p>
            </div>
          </div>
          <div {...getRootProps()} className="shrink-0 cursor-pointer">
            <input {...getInputProps()} />
            <Chip size="sm" variant="flat" color="primary" className="text-[10px] font-bold cursor-pointer hover:opacity-80">
              Replace File
            </Chip>
          </div>
        </div>
      ) : (
        /* Empty Dropzone State */
        <div
          {...getRootProps()}
          className={`group p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 flex flex-col items-center justify-center text-center select-none ${
            isDragReject
              ? "border-rose-400 bg-rose-50/50 dark:bg-rose-950/20"
              : isDragActive
              ? "border-meraki-teal bg-teal-50/60 dark:bg-teal-950/40 scale-[1.01]"
              : "border-slate-200 dark:border-zinc-800 hover:border-meraki-teal dark:hover:border-teal-400 bg-slate-50/60 dark:bg-zinc-900/60 hover:bg-teal-50/20 dark:hover:bg-teal-950/10"
          }`}
        >
          <input {...getInputProps()} />
          <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-meraki-teal border border-teal-200/50 dark:border-teal-900/40 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            {isDragReject ? (
              <InfoCircleIcon fill="currentColor" className="w-5 h-5 text-rose-500" />
            ) : (
              <AddNoteBulkIcon className="w-5 h-5" />
            )}
          </div>
          <p className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading">
            {isDragActive
              ? "Drop the file right here..."
              : "Drag & drop file here, or click to browse"}
          </p>
          <p className="text-[11px] text-meraki-muted dark:text-zinc-400 mt-0.5">
            PDF or image documents up to {(maxSize / (1024 * 1024)).toFixed(0)}MB supported
          </p>
        </div>
      )}
    </div>
  );
};

export default CommonFileDropzone;
