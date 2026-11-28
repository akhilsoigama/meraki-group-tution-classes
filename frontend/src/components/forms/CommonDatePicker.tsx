import React from "react";
import { DatePicker } from "@heroui/react";
import { parseDate, CalendarDate } from "@internationalized/date";
import { CalendarBoldIcon } from "@heroui/shared-icons";

export interface CommonDatePickerProps {
  label?: string;
  required?: boolean;
  error?: string;
  errorMessage?: string;
  helperText?: string;
  value?: string; // YYYY-MM-DD
  onChange?: (dateStr: string) => void;
  onValueChange?: (dateStr: string) => void;
  startContent?: React.ReactNode;
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
}

export default function CommonDatePicker({
  label,
  required = false,
  error,
  errorMessage,
  helperText,
  value,
  onChange,
  onValueChange,
  startContent,
  min,
  max,
  disabled = false,
  className = "",
}: CommonDatePickerProps) {
  const displayError = error || errorMessage;

  // Convert string "YYYY-MM-DD" to CalendarDate
  const parsedValue = React.useMemo(() => {
    if (!value) return null;
    try {
      return parseDate(value);
    } catch {
      return null;
    }
  }, [value]);

  const minValue = React.useMemo(() => {
    if (!min) return undefined;
    try {
      return parseDate(min);
    } catch {
      return undefined;
    }
  }, [min]);

  const maxValue = React.useMemo(() => {
    if (!max) return undefined;
    try {
      return parseDate(max);
    } catch {
      return undefined;
    }
  }, [max]);

  const handleDateChange = (dateVal: CalendarDate | null) => {
    const formatted = dateVal ? dateVal.toString() : "";
    if (onValueChange) onValueChange(formatted);
    if (onChange) onChange(formatted);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading flex items-center gap-1">
          <span>{label}</span>
          {required && <span className="text-rose-500 font-bold">*</span>}
        </label>
      )}

      <DatePicker
        aria-label={label || "Date Picker"}
        variant="flat"
        size="md"
        showMonthAndYearPickers
        value={parsedValue as any}
        onChange={handleDateChange as any}
        minValue={minValue as any}
        maxValue={maxValue as any}
        isDisabled={disabled}
        isInvalid={!!displayError}
        errorMessage={displayError}
        description={helperText}
        startContent={startContent}
        selectorIcon={<CalendarBoldIcon className="w-4 h-4 text-meraki-muted dark:text-zinc-400" />}
        classNames={{
          base: "w-full",
          inputWrapper: displayError
            ? "rounded-xl h-11 bg-rose-50 dark:bg-rose-950/40 text-rose-500 shadow-2xs border border-rose-300 dark:border-rose-800 px-4"
            : "rounded-xl h-11 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800/90 dark:hover:bg-zinc-700/80 shadow-2xs border border-slate-200/80 dark:border-zinc-700/80 px-4",
          innerWrapper: "gap-3",
          selectorButton: "text-meraki-muted dark:text-zinc-400 hover:text-meraki-teal dark:hover:text-teal-400",
          segment: "text-zinc-900 dark:text-zinc-100 font-medium data-[placeholder=true]:text-zinc-400 dark:data-[placeholder=true]:text-zinc-500",
          errorMessage: "text-[11px] font-medium text-rose-500",
          description: "text-[11px] text-meraki-muted dark:text-zinc-400",
          calendar: "border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100",
          calendarContent: "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100",
        }}
      />
    </div>
  );
}
