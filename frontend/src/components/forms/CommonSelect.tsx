import React from "react";
import { Select, SelectItem } from "@heroui/react";
import { ChevronDownIcon } from "@heroui/shared-icons";

export interface CommonSelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface CommonSelectProps {
  label?: string;
  required?: boolean;
  error?: string;
  errorMessage?: string;
  helperText?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string) => void;
  options: Array<CommonSelectOption | string>;
  placeholder?: string;
  startContent?: React.ReactNode;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

export default function CommonSelect({
  label,
  required = false,
  error,
  errorMessage,
  helperText,
  value = "",
  onChange,
  onValueChange,
  options = [],
  placeholder = "Select an option",
  startContent,
  disabled = false,
  name,
  id,
  className = "",
}: CommonSelectProps) {
  const displayError = error || errorMessage;
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  const formattedOptions: CommonSelectOption[] = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedKeys = React.useMemo(() => {
    if (value === undefined || value === null || value === "") return new Set<string>([]);
    return new Set<string>([String(value)]);
  }, [value]);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-rose-500 font-bold">*</span>}
        </label>
      )}

      <Select
        id={selectId}
        name={name}
        aria-label={label || placeholder || "Select"}
        variant="flat"
        size="md"
        placeholder={placeholder}
        selectedKeys={selectedKeys}
        onSelectionChange={(keys) => {
          if (keys !== "all") {
            const selectedVal = Array.from(keys)[0]?.toString() || "";
            if (onValueChange) onValueChange(selectedVal);
          }
        }}
        onChange={(e) => {
          const val = typeof e === "string" ? e : e?.target?.value || "";
          if (onValueChange && val) onValueChange(val);
          if (onChange) onChange(e as any);
        }}
        startContent={startContent}
        selectorIcon={<ChevronDownIcon className="w-4 h-4 text-slate-600 dark:text-zinc-200 shrink-0 pointer-events-none transition-transform" />}
        popoverProps={{
          classNames: {
            base: "bg-white dark:bg-zinc-900 shadow-xl rounded-2xl border border-slate-200 dark:border-zinc-800 p-0 overflow-hidden",
            content: "bg-white dark:bg-zinc-900 shadow-none border-none p-1.5 w-full text-zinc-900 dark:text-zinc-100",
          },
        }}
        listboxProps={{
          itemClasses: {
            base: "rounded-xl py-2.5 px-3 text-xs font-semibold data-[hover=true]:bg-slate-100 dark:data-[hover=true]:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 transition-colors cursor-pointer",
          },
        }}
        isInvalid={!!displayError}
        errorMessage={displayError}
        description={helperText}
        isDisabled={disabled}
        classNames={{
          trigger: displayError
            ? "rounded-xl h-11 bg-rose-50 dark:bg-rose-950/40 text-rose-500 shadow-2xs border border-rose-300 dark:border-rose-800 px-4"
            : "rounded-xl h-11 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800/90 dark:hover:bg-zinc-700/80 shadow-2xs border border-slate-200/80 dark:border-zinc-700/80 px-4",
          selectorIcon: "text-slate-600 dark:text-zinc-200 end-3",
          innerWrapper: "gap-3",
          value: "text-sm font-medium text-meraki-text dark:text-zinc-100",
          errorMessage: "text-[11px] font-medium text-rose-500",
          description: "text-[11px] text-meraki-muted dark:text-zinc-400",
          popoverContent: "rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xl bg-white dark:bg-zinc-900 p-1.5",
        }}
      >
        {formattedOptions.map((opt) => (
          <SelectItem
            key={opt.value}
            textValue={opt.label}
            isDisabled={opt.disabled}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-semibold text-xs text-meraki-deep-teal dark:text-zinc-200">
                {opt.label}
              </span>
              {opt.description && (
                <span className="text-[10px] text-meraki-muted ml-2">
                  {opt.description}
                </span>
              )}
            </div>
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
