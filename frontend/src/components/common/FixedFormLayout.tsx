import React from "react";

export interface FixedFormLayoutProps {
  /** Fixed header content: title, subtitle, icon, or top actions */
  header?: React.ReactNode;
  /** Optional fixed stepper, tabs, or stage navigation bar */
  stepper?: React.ReactNode;
  /** Main scrollable form content (fields, sections, headings) */
  children: React.ReactNode;
  /** Fixed bottom action bar: Next, Previous, Submit, Cancel buttons */
  footer?: React.ReactNode;
  /** Maximum width constraint on desktop (e.g., 'max-w-2xl', 'max-w-4xl') */
  maxWidth?: string;
  /** Container CSS classes */
  className?: string;
  /** Inner scrollable body CSS classes */
  contentClassName?: string;
  /** Optional form submit handler if wrapped in <form> */
  onSubmit?: (e: React.FormEvent) => void;
}

/**
 * FixedFormLayout provides a standardized, app-like fixed form experience.
 * - Viewport-aware with 100dvh boundaries (never causes outer body scroll).
 * - Fixed Header & Fixed Stepper remain pinned at the top.
 * - Dedicated internal scrollable form body with mobile overscroll-contain.
 * - Fixed Action Bar stays pinned at the bottom with safe-area insets.
 */
export const FixedFormLayout: React.FC<FixedFormLayoutProps> = ({
  header,
  stepper,
  children,
  footer,
  maxWidth = "max-w-3xl",
  className = "",
  contentClassName = "",
  onSubmit,
}) => {
  const content = (
    <div
      className={`flex flex-col h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] w-full ${maxWidth} mx-auto bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xl overflow-hidden min-h-0 select-text ${className}`}
    >
      {/* 1. FIXED HEADER */}
      {header && (
        <div className="shrink-0 border-b border-slate-100 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs px-4 sm:px-6 py-3.5 z-20">
          {header}
        </div>
      )}

      {/* 2. FIXED STEPPER / NAVIGATION */}
      {stepper && (
        <div className="shrink-0 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/70 z-10">
          {stepper}
        </div>
      )}

      {/* 3. SCROLLABLE MAIN FORM CONTAINER */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5 space-y-4 sm:space-y-5 scroll-pb-20 touch-auto ${contentClassName}`}
        style={{
          scrollPaddingBottom: "5rem",
          scrollPaddingTop: "1rem",
        }}
      >
        {children}
      </div>

      {/* 4. FIXED BOTTOM ACTION BAR */}
      {footer && (
        <div className="shrink-0 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs px-4 sm:px-6 py-3 sm:py-3.5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 z-20">
          {footer}
        </div>
      )}
    </div>
  );

  if (onSubmit) {
    return (
      <form onSubmit={onSubmit} className="w-full flex justify-center">
        {content}
      </form>
    );
  }

  return content;
};

export default FixedFormLayout;
