import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { DeleteIcon } from "@heroui/shared-icons";

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title?: string;
  itemName?: string;
  itemType?: string;
  description?: string;
  isPending?: boolean;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
}

export default function ConfirmDeleteModal({
  isOpen,
  onOpenChange,
  title,
  itemName,
  itemType = "item",
  description,
  isPending = false,
  isLoading = false,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const pending = isPending || isLoading;
  const modalTitle =
    title ||
    `Delete ${itemType.charAt(0).toUpperCase() + itemType.slice(1)}`;

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="center"
      size="md"
      backdrop="blur"
      classNames={{
        base: "rounded-2xl border-none bg-meraki-surface dark:bg-zinc-900 mx-3 my-auto shadow-xl",
        header: "pb-3",
        footer: "pt-3",
        closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 hover:text-slate-950 dark:text-zinc-100 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-300 dark:border-zinc-700 shadow-2xs active:scale-95",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center shrink-0">
                <DeleteIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-rose-600 dark:text-rose-400 font-heading">
                  {modalTitle}
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal mt-0.5">
                  This action cannot be undone
                </p>
              </div>
            </ModalHeader>
            <ModalBody className="py-4 space-y-2">
              <p className="text-xs sm:text-sm text-meraki-deep-teal dark:text-zinc-200 leading-relaxed">
                Are you sure you want to permanently delete{" "}
                {itemName ? (
                  <span className="font-bold text-meraki-deep-teal dark:text-white">
                    "{itemName}"
                  </span>
                ) : (
                  `this ${itemType}`
                )}
                ?
              </p>
              <p className="text-xs text-meraki-muted dark:text-zinc-400">
                {description ||
                  `This ${itemType} and all associated data will be removed immediately from the server.`}
              </p>
            </ModalBody>
            <ModalFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 w-full">
              <Button
                fullWidth
                variant="flat"
                onPress={onClose}
                className="sm:w-auto h-10 rounded-xl text-xs font-semibold border-none"
              >
                Cancel
              </Button>
              <Button
                fullWidth
                color="danger"
                isLoading={pending}
                onPress={async () => {
                  await onConfirm();
                  onClose();
                }}
                className="sm:w-auto h-10 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white text-xs font-heading border-none shadow-xs cursor-pointer"
                startContent={!pending && <DeleteIcon className="w-4 h-4" />}
              >
                Delete
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
