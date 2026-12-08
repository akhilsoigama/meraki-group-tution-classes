import React, { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Divider,
  Button,
  Chip,
} from "@heroui/react";
import {
  HeroFileTextIcon as FileText,
  HeroDownloadIcon as Download,
  HeroLinkIcon as ExternalLink,
  HeroPrinterIcon as Printer,
  HeroZoomInIcon as ZoomIn,
  HeroZoomOutIcon as ZoomOut,
  HeroRefreshIcon as RotateCw,
  HeroRefreshIcon as RotateCcw,
  HeroCloseIcon as X,
  HeroHelpCircleIcon as FileQuestion,
} from "./HeroIcons";
import { toast } from "sonner";

export interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  fileUrl?: string | null;
  fileName?: string;
  isPdfHint?: boolean;
  footerContent?: React.ReactNode;
}

export const resolveDocumentUrl = (url?: string | null): string => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed === "/" ||
    trimmed === "#" ||
    trimmed === "null" ||
    trimmed === "undefined"
  ) {
    return "";
  }

  // Convert localhost:4000/uploads/ to relative /uploads/ for same-origin iframe/object preview
  if (trimmed.includes("localhost:4000/uploads/")) {
    return trimmed.substring(trimmed.indexOf("/uploads/"));
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    try {
      const parsed = new URL(trimmed);
      if (!parsed.pathname || parsed.pathname === "/") {
        return "";
      }
    } catch {
      return "";
    }
    return trimmed;
  }

  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (path === "/") return "";
  return path;
};

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  fileUrl,
  fileName,
  isPdfHint = false,
  footerContent,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  const resolvedUrl = resolveDocumentUrl(fileUrl);
  const isValidDoc = Boolean(
    resolvedUrl &&
      resolvedUrl !== "/" &&
      resolvedUrl !== "#" &&
      resolvedUrl !== "http://localhost:4000/" &&
      resolvedUrl !== "http://localhost:4000" &&
      !resolvedUrl.endsWith("localhost:4000/") &&
      !resolvedUrl.endsWith("localhost:4000")
  );

  const isPdf =
    isValidDoc &&
    (isPdfHint ||
      resolvedUrl.toLowerCase().includes(".pdf") ||
      resolvedUrl.startsWith("data:application/pdf"));
  const isImage =
    isValidDoc &&
    !isPdf &&
    (Boolean(resolvedUrl.match(/\.(jpg|jpeg|png|webp|gif)($|\?)/i)) ||
      resolvedUrl.startsWith("data:image/"));

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.5));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleResetView = () => {
    setZoomLevel(1);
    setRotation(0);
  };

  const handleDownload = () => {
    if (!isValidDoc) {
      toast.error("No document file attached");
      return;
    }
    const link = document.createElement("a");
    link.href = resolvedUrl;
    link.target = "_blank";
    link.download =
      fileName || `${title.replace(/[^a-zA-Z0-9_-]/g, "_")}${isPdf ? ".pdf" : ".jpg"}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading document...");
  };

  const handleOpenInNewTab = () => {
    if (!isValidDoc) {
      toast.error("No document file attached");
      return;
    }
    window.open(resolvedUrl, "_blank", "noopener,noreferrer");
  };

  const handlePrint = () => {
    if (!isValidDoc) {
      toast.error("No document to print");
      return;
    }
    if (isPdf) {
      const printWindow = window.open(resolvedUrl, "_blank");
      if (printWindow) {
        printWindow.focus();
      } else {
        toast.info("Opening PDF in a new tab for printing");
        handleOpenInNewTab();
      }
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to print");
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { margin: 0; padding: 20px; display: flex; flex-direction: column; align-items: center; font-family: sans-serif; background: #fff; }
            img { max-width: 100%; height: auto; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            h2 { margin-bottom: 6px; color: #042F2E; }
            p { color: #64748B; margin-top: 0; font-size: 13px; }
          </style>
        </head>
        <body>
          <h2>${title}</h2>
          ${subtitle ? `<p>${subtitle}</p>` : ""}
          <img src="${resolvedUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleResetView();
          onClose();
        }
      }}
      placement="center"
      size="5xl"
      backdrop="blur"
      scrollBehavior="inside"
      hideCloseButton={true}
      classNames={{
        base: "rounded-2xl sm:rounded-3xl border-none bg-white dark:bg-zinc-950 text-slate-900 dark:text-white h-[94dvh] sm:h-[88vh] max-h-[94dvh] sm:max-h-[90vh] shadow-2xl overflow-hidden m-1 sm:m-auto flex flex-col",
        header:
          "border-none bg-white dark:bg-zinc-900 px-3.5 py-3 sm:px-6 sm:py-4 shrink-0",
        body: "p-0 bg-slate-100 dark:bg-zinc-950 overflow-hidden flex-1 min-h-0 flex flex-col",
        footer:
          "border-none bg-white dark:bg-zinc-900 px-3.5 py-2.5 sm:px-6 sm:py-3 shrink-0",
        closeButton: "hidden",
      }}
    >
      <ModalContent className="flex flex-col h-full min-h-0">
        {/* Header */}
        <ModalHeader className="flex items-center justify-between gap-2 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/70 dark:text-teal-300 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold font-heading text-meraki-deep-teal dark:text-white truncate">
                  {title}
                </h2>
                {badge && (
                  <Chip
                    size="sm"
                    variant="flat"
                    className="font-mono font-bold text-[10px] h-5 shrink-0 bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/80 dark:text-teal-300 px-1.5"
                  >
                    {badge}
                  </Chip>
                )}
              </div>
              {subtitle && (
                <p className="text-[11px] sm:text-xs text-meraki-muted dark:text-zinc-400 truncate mt-0.5 font-mono">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isValidDoc && (
              <>
                <Button
                  isIconOnly
                  size="sm"
                  variant="flat"
                  onPress={handleOpenInNewTab}
                  className="sm:hidden bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 min-w-8 w-8 h-8 rounded-xl cursor-pointer"
                  title="Open in New Tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>

                <Button
                  size="sm"
                  variant="flat"
                  onPress={handleOpenInNewTab}
                  className="hidden sm:inline-flex bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 text-xs font-heading font-bold px-3 h-8 rounded-xl cursor-pointer"
                  startContent={<ExternalLink className="w-3.5 h-3.5" />}
                >
                  Open Tab
                </Button>

                <Button
                  size="sm"
                  variant="flat"
                  onPress={handlePrint}
                  className="hidden md:inline-flex bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 text-xs font-heading font-bold px-3 h-8 rounded-xl cursor-pointer"
                  startContent={<Printer className="w-3.5 h-3.5" />}
                >
                  Print
                </Button>

                <Button
                  isIconOnly
                  size="sm"
                  color="primary"
                  onPress={handleDownload}
                  className="sm:hidden bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-xs min-w-8 w-8 h-8 rounded-xl cursor-pointer"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </Button>

                <Button
                  size="sm"
                  color="primary"
                  onPress={handleDownload}
                  className="hidden sm:inline-flex bg-meraki-teal hover:bg-meraki-teal-hover text-white text-xs font-heading font-bold shadow-xs px-3.5 h-8 rounded-xl cursor-pointer"
                  startContent={<Download className="w-3.5 h-3.5" />}
                >
                  Download
                </Button>
              </>
            )}

            <Button
              isIconOnly
              size="sm"
              variant="flat"
              onPress={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 min-w-8 w-8 h-8 rounded-xl cursor-pointer"
              title="Close Preview"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </ModalHeader>

        <Divider className="bg-slate-100 dark:bg-zinc-800" />

        {/* Body */}
        <ModalBody className="relative flex flex-col flex-1 min-h-0 w-full overflow-hidden">
          {!isValidDoc ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 px-6 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 dark:bg-amber-950/40 dark:text-amber-400 flex items-center justify-center">
                <FileQuestion className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-meraki-deep-teal dark:text-white font-heading">
                No Document Attached
              </h3>
              <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm">
                The document file for this record is not available yet.
              </p>
            </div>
          ) : isPdf ? (
            <div className="w-full h-full flex flex-col flex-1 min-h-0 bg-slate-200 dark:bg-zinc-950">
              <object
                data={`${resolvedUrl}#toolbar=1&navpanes=0`}
                type="application/pdf"
                className="w-full h-full flex-1 min-h-0"
              >
                <iframe
                  src={`${resolvedUrl}#toolbar=1`}
                  title={title}
                  className="w-full h-full min-h-0 border-none"
                >
                  <div className="p-8 text-center space-y-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                      Your browser does not support embedded PDF viewing.
                    </p>
                    <Button
                      color="primary"
                      className="bg-meraki-teal text-white font-bold"
                      onPress={handleOpenInNewTab}
                    >
                      Open PDF Directly
                    </Button>
                  </div>
                </iframe>
              </object>
            </div>
          ) : isImage ? (
            <div className="flex-1 min-h-0 w-full flex flex-col bg-slate-100 dark:bg-zinc-950">
              {/* Scrollable Image Stage */}
              <div className="flex-1 min-h-0 w-full overflow-auto flex items-center justify-center p-4 sm:p-6">
                <div
                  style={{
                    transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                    transition: "transform 0.2s cubic-bezier(0.2, 0, 0, 1)",
                  }}
                  className="origin-center flex items-center justify-center"
                >
                  <img
                    src={resolvedUrl}
                    alt={title}
                    className="max-h-[58vh] sm:max-h-[64vh] w-auto max-w-[90vw] sm:max-w-[78vw] rounded-2xl object-contain shadow-xl select-none"
                  />
                </div>
              </div>

              {/* Clean Docked Image Controls (Never overlaps image) */}
              <div className="shrink-0 py-2.5 px-4 flex items-center justify-center bg-slate-100/80 dark:bg-zinc-950/90">
                <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white dark:bg-zinc-900 shadow-sm">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    onPress={handleZoomOut}
                    isDisabled={zoomLevel <= 0.5}
                    className="w-8 h-8 min-w-8 rounded-xl text-meraki-deep-teal dark:text-zinc-200 cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <span className="px-2 text-xs font-mono font-bold text-meraki-deep-teal dark:text-zinc-200 min-w-[46px] text-center select-none">
                    {Math.round(zoomLevel * 100)}%
                  </span>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    onPress={handleZoomIn}
                    isDisabled={zoomLevel >= 3}
                    className="w-8 h-8 min-w-8 rounded-xl text-meraki-deep-teal dark:text-zinc-200 cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Divider orientation="vertical" className="h-4 bg-slate-200 dark:bg-zinc-700 mx-0.5" />
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    onPress={handleRotate}
                    className="w-8 h-8 min-w-8 rounded-xl text-meraki-deep-teal dark:text-zinc-200 cursor-pointer"
                    title="Rotate 90°"
                  >
                    <RotateCw className="w-4 h-4" />
                  </Button>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    onPress={handleResetView}
                    isDisabled={zoomLevel === 1 && rotation === 0}
                    className="w-8 h-8 min-w-8 rounded-xl text-meraki-deep-teal dark:text-zinc-200 cursor-pointer"
                    title="Reset View"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full flex-1 flex flex-col items-center justify-center py-16 px-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-meraki-teal/15 text-meraki-teal flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
                  {title}
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-1 max-w-sm">
                  Click below to view or download this document.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  color="primary"
                  className="bg-meraki-teal text-white font-bold"
                  onPress={handleOpenInNewTab}
                  startContent={<ExternalLink className="w-4 h-4" />}
                >
                  Open in New Tab
                </Button>
                <Button
                  variant="flat"
                  className="bg-slate-200 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-bold"
                  onPress={handleDownload}
                  startContent={<Download className="w-4 h-4" />}
                >
                  Download File
                </Button>
              </div>
            </div>
          )}
        </ModalBody>

        {footerContent && (
          <>
            <Divider className="bg-slate-100 dark:bg-zinc-800" />
            <ModalFooter className="w-full">{footerContent}</ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default DocumentPreviewModal;
