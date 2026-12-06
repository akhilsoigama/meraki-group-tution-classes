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
  scrollBehavior?: "inside" | "outside" | "normal";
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
  scrollBehavior = "inside",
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
      scrollBehavior={scrollBehavior}
      isDismissable={isDismissable}
      hideCloseButton={hideCloseButton}
      placement="center"
      classNames={{
        wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
        base: `rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-auto my-auto h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[88dvh] shadow-2xl overflow-hidden flex flex-col min-h-0 ${className}`,
        header: "shrink-0 border-b border-slate-100 dark:border-zinc-800/80 pb-3.5 pt-4 px-5 sm:px-6 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs z-20",
        body: "flex-1 min-h-0 py-4 px-5 sm:px-6 space-y-4 overflow-y-auto overscroll-contain touch-auto",
        footer: "shrink-0 border-t border-slate-100 dark:border-zinc-800/80 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-4 px-5 sm:px-6 flex items-center justify-end gap-2.5 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs z-20",
        closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 hover:text-slate-950 dark:text-zinc-100 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-300 dark:border-zinc-700 shadow-2xs active:scale-95",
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
