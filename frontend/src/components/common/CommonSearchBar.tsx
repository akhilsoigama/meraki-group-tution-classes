import React from "react";
import { Input } from "@heroui/react";
import { SearchIcon, CloseIcon } from "@heroui/shared-icons";

export interface CommonSearchBarProps {
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
  size?: "sm" | "md";
  autoFocus?: boolean;
  isDisabled?: boolean;
  id?: string;
}

export default function CommonSearchBar({
  value,
  onChange,
  onValueChange,
  onClear,
  placeholder = "Search...",
  className = "",
  size = "md",
  autoFocus = false,
  isDisabled = false,
  id,
}: CommonSearchBarProps) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onValueChange) {
      onValueChange("");
    }
  };

  const isSmall = size === "sm";

  return (
    <div className={`relative w-full ${className}`}>
      <Input
        id={id || "app-search-input"}
        name="searchQuery"
        type="search"
        autoComplete="off"
        aria-label={placeholder}
        variant="flat"
        size={isSmall ? "sm" : "md"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onValueChange={onValueChange}
        isDisabled={isDisabled}
        autoFocus={autoFocus}
        startContent={
          <SearchIcon
            className={`${
              isSmall ? "w-3.5 h-3.5" : "w-4 h-4"
            } text-meraki-muted dark:text-zinc-400 shrink-0`}
          />
        }
        endContent={
          value ? (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              title="Clear search"
            >
              <CloseIcon className={isSmall ? "w-3 h-3" : "w-3.5 h-3.5"} />
            </button>
          ) : null
        }
        classNames={{
          inputWrapper: `${
            isSmall ? "h-9 rounded-xl px-2.5" : "h-10 sm:h-11 rounded-xl px-3 sm:px-4"
          } bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800/90 dark:hover:bg-zinc-700/80 shadow-2xs border border-slate-200/80 dark:border-zinc-700/80 transition-all focus-within:border-meraki-teal dark:focus-within:border-teal-500`,
          innerWrapper: "gap-2",
          input:
            "!border-none !outline-none !shadow-none !ring-0 text-xs sm:text-sm font-medium text-meraki-text dark:text-zinc-100 placeholder:text-meraki-muted/60 dark:placeholder:text-zinc-500 h-full w-full bg-transparent font-heading",
        }}
      />
    </div>
  );
}
