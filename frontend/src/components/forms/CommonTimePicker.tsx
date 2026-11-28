import React from "react";
import { TimeInput } from "@heroui/react";
import { parseTime, Time } from "@internationalized/date";

export interface CommonTimePickerProps {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  value?: string; // HH:MM
  onChange?: (timeStr: string) => void;
  onValueChange?: (timeStr: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function CommonTimePicker({
  label,
  required = false,
  error,
  helperText,
  value,
  onChange,
  onValueChange,
  disabled = false,
  className = "",
}: CommonTimePickerProps) {
  const parsedValue = React.useMemo(() => {
    if (!value) return null;
    try {
      return parseTime(value);
    } catch {
      return null;
    }
  }, [value]);

  const handleTimeChange = (timeVal: Time | null) => {
    if (!timeVal) {
      if (onValueChange) onValueChange("");
      if (onChange) onChange("");
      return;
    }
    const hh = String(timeVal.hour).padStart(2, "0");
    const mm = String(timeVal.minute).padStart(2, "0");
    const formatted = `${hh}:${mm}`;
    if (onValueChange) onValueChange(formatted);
    if (onChange) onChange(formatted);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-rose-500 font-bold">*</span>}
        </label>
      )}

      <TimeInput
        aria-label={label || "Time Picker"}
        variant="flat"
        size="sm"
        value={parsedValue as any}
        onChange={handleTimeChange as any}
        isDisabled={disabled}
        isInvalid={!!error}
        errorMessage={error}
        description={helperText}
        classNames={{
          base: "w-full",
          inputWrapper: error
            ? "rounded-xl h-10 bg-rose-50 dark:bg-rose-950/40 text-rose-500 shadow-2xs border-none"
            : "rounded-xl h-10 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 shadow-2xs border-none",
          errorMessage: "text-[11px] font-medium text-rose-500",
          description: "text-[11px] text-meraki-muted",
        }}
      />
    </div>
  );
}
