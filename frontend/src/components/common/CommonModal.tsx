import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/react";

export interface CommonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full";
  isDismissable?: boolean;
  backdrop?: "transparent" | "opaque" | "blur";
  className?: string;
  hideCloseButton?: boolean;
}

export const CommonModal: React.FC<CommonModalProps> = ({
  isOpen,
  onClose,
  onOpenChange,
  title,
  subtitle,
  icon,
  children,
  footer,
  size = "md",
  isDismissable = true,
  backdrop = "blur",
  className = "",
  hideCloseButton = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={onOpenChange}
      size={size}
      backdrop={backdrop}
      isDismissable={isDismissable}
      hideCloseButton={hideCloseButton}
      placement="center"
      classNames={{
        wrapper: "p-4 sm:p-6",
        base: `rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-auto my-auto max-h-[85vh] shadow-2xl overflow-hidden ${className}`,
        header: "border-b border-slate-100 dark:border-zinc-800/80 pb-3.5 pt-4 px-5 sm:px-6",
        body: "py-4 px-5 sm:px-6 space-y-4 max-h-[75vh] overflow-y-auto",
        footer: "border-t border-slate-100 dark:border-zinc-800/80 pt-3 pb-4 px-5 sm:px-6 flex items-center justify-end gap-2.5",
        closeButton: "top-3.5 right-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer",
      }}
    >
      <ModalContent>
        {() => (
          <>
            <ModalHeader className="flex items-center gap-3">
              {icon && (
                <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center shrink-0 border border-meraki-teal/20">
                  {icon}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-base sm:text-lg font-bold text-meraki-deep-teal dark:text-white font-heading tracking-tight leading-snug">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-0.5 leading-normal">
                    {subtitle}
                  </p>
                )}
              </div>
            </ModalHeader>

            <ModalBody>{children}</ModalBody>

            {footer && <ModalFooter>{footer}</ModalFooter>}
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default CommonModal;
