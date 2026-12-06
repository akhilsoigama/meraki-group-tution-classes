import React, { useState, useMemo } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  Input,
} from "@heroui/react";
import { SearchIcon, CloseIcon } from "@heroui/shared-icons";

export interface CommonSearchModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  placeholder?: string;
  items: T[];
  filterFn?: (item: T, query: string) => boolean;
  renderItem: (item: T, index: number) => React.ReactNode;
  onSelect?: (item: T) => void;
  emptyMessage?: string;
  itemKey?: (item: T, index: number) => string | number;
}

export function CommonSearchModal<T>({
  isOpen,
  onClose,
  title = "Quick Search",
  placeholder = "Type to search...",
  items,
  filterFn,
  renderItem,
  onSelect,
  emptyMessage = "No matching results found.",
  itemKey,
}: CommonSearchModalProps<T>) {
  const [query, setQuery] = useState("");

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;

    if (filterFn) {
      return items.filter((item) => filterFn(item, q));
    }

    // Default string matcher if no filterFn provided
    return items.filter((item) => {
      try {
        return JSON.stringify(item).toLowerCase().includes(q);
      } catch {
        return false;
      }
    });
  }, [items, query, filterFn]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const handleItemClick = (item: T) => {
    if (onSelect) {
      onSelect(item);
    }
    handleClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => !open && handleClose()}
      placement="top"
      size="md"
      backdrop="blur"
      classNames={{
        base: "rounded-2xl border border-meraki-border dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-3 mt-16 max-h-[80vh] shadow-2xl overflow-hidden",
        header: "border-b border-meraki-border dark:border-zinc-800 p-3",
        body: "p-0",
        closeButton: "top-3 right-3 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 hover:text-slate-950 dark:text-zinc-100 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-300 dark:border-zinc-700 shadow-2xs active:scale-95",
      }}
    >
      <ModalContent>
        {/* Search Input Header */}
        <ModalHeader className="flex flex-col gap-2">
          <Input
            autoFocus
            variant="flat"
            size="sm"
            placeholder={placeholder}
            value={query}
            onValueChange={setQuery}
            startContent={<SearchIcon width={16} height={16} className="text-meraki-muted shrink-0" />}
            endContent={
              query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  <CloseIcon width={14} height={14} />
                </button>
              ) : null
            }
            classNames={{
              inputWrapper:
                "h-10 bg-zinc-100 dark:bg-zinc-800/60 rounded-xl border-none shadow-none text-xs",
            }}
          />
        </ModalHeader>

        {/* Scrollable Results Body */}
        <ModalBody className="max-h-[60vh] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/60 p-2">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-meraki-muted dark:text-zinc-400">
              {emptyMessage}
            </div>
          ) : (
            <div className="space-y-1">
              {filteredItems.map((item, idx) => {
                const key = itemKey ? itemKey(item, idx) : idx;
                return (
                  <div
                    key={key}
                    onClick={() => handleItemClick(item)}
                    className="p-2.5 rounded-xl hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                  >
                    {renderItem(item, idx)}
                  </div>
                );
              })}
            </div>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default CommonSearchModal;
