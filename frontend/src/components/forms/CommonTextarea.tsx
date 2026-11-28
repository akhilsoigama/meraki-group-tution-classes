import React from "react";
import { Textarea } from "@heroui/react";

export interface CommonTextareaProps {
  label?: string;
  required?: boolean;
  error?: string;
  errorMessage?: string;
  helperText?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onValueChange?: (value: string) => void;
  rows?: number;
  minRows?: number;
  maxRows?: number;
  maxLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

export default function CommonTextarea({
  label,
  required = false,
  error,
  errorMessage,
  helperText,
  placeholder,
  value = "",
  onChange,
  onValueChange,
  rows = 3,
  minRows,
  maxRows,
  maxLength,
  disabled = false,
  readOnly = false,
  name,
  id,
  className = "",
}: CommonTextareaProps) {
  const textareaId = id || (label ? `textarea-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);
  const displayError = error || errorMessage;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-rose-500 font-bold">*</span>}
        </label>
      )}

      <Textarea
        id={textareaId}
        name={name}
        aria-label={label || placeholder || "Textarea"}
        variant="flat"
        size="md"
        minRows={minRows ?? rows}
        maxRows={maxRows}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onValueChange={onValueChange}
        isInvalid={!!displayError}
        errorMessage={displayError}
        description={helperText}
        isDisabled={disabled}
        isReadOnly={readOnly}
        maxLength={maxLength}
        classNames={{
          inputWrapper: displayError
            ? "rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 shadow-2xs border-none px-3.5 py-2.5"
            : "rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 shadow-2xs border-none px-3.5 py-2.5",
          input: "!border-none !outline-none !shadow-none !ring-0 text-sm font-medium text-meraki-text dark:text-white placeholder:text-meraki-muted/60 bg-transparent",
          errorMessage: "text-[11px] font-medium text-rose-500",
          description: "text-[11px] text-meraki-muted",
        }}
      />
    </div>
  );
}
