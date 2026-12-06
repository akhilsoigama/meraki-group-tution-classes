import React from "react";
import { Input } from "@heroui/react";

export interface CommonInputProps {
  label?: string;
  required?: boolean;
  isRequired?: boolean;
  error?: string;
  errorMessage?: string;
  helperText?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string) => void;
  startContent?: React.ReactNode;
  endContent?: React.ReactNode;
  type?: string;
  maxLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  name?: string;
  id?: string;
  className?: string;
  autoFocus?: boolean;
  autoComplete?: string;
}

export default function CommonInput({
  label,
  required = false,
  isRequired = false,
  error,
  errorMessage,
  helperText,
  placeholder,
  value = "",
  onChange,
  onValueChange,
  startContent,
  endContent,
  type = "text",
  maxLength,
  disabled = false,
  readOnly = false,
  min,
  max,
  step,
  name,
  id,
  className = "",
  autoFocus = false,
  autoComplete,
}: CommonInputProps) {
  const isMandatory = required || isRequired;
  const displayError = error || errorMessage;
  const inputId = id || (name ? `input-${name}` : label ? `input-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);
  const resolvedAutoComplete = autoComplete || (type === "search" ? "off" : undefined);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading flex items-center gap-1"
        >
          <span>{label}</span>
          {isMandatory && <span className="text-rose-500 font-bold">*</span>}
        </label>
      )}

      <Input
        id={inputId}
        name={name}
        type={type}
        autoComplete={resolvedAutoComplete}
        aria-label={label || placeholder || "Input"}
        variant="flat"
        size="md"
        placeholder={placeholder}
        value={String(value ?? "")}
        onChange={onChange}
        onValueChange={onValueChange}
        startContent={startContent}
        endContent={endContent}
        isInvalid={!!displayError}
        errorMessage={displayError}
        description={helperText}
        isDisabled={disabled}
        isRequired={isMandatory}
        isReadOnly={readOnly}
        maxLength={maxLength}
        min={min as any}
        max={max as any}
        step={step as any}
        autoFocus={autoFocus}
        classNames={{
          inputWrapper: displayError
            ? "rounded-xl h-11 bg-rose-50 dark:bg-rose-950/40 text-rose-500 shadow-2xs border border-rose-300 dark:border-rose-800 px-4"
            : "rounded-xl h-11 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800/90 dark:hover:bg-zinc-700/80 shadow-2xs border border-slate-200/80 dark:border-zinc-700/80 px-4",
          innerWrapper: "gap-3",
          input: "!border-none !outline-none !shadow-none !ring-0 text-sm font-medium text-meraki-text dark:text-zinc-100 placeholder:text-meraki-muted/60 dark:placeholder:text-zinc-500 h-full w-full bg-transparent",
          errorMessage: "text-[11px] font-medium text-rose-500",
          description: "text-[11px] text-meraki-muted dark:text-zinc-400",
        }}
      />
    </div>
  );
}
