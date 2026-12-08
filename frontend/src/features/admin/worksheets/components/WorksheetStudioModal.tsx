import React, { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  Button,
  ButtonGroup,
  Chip,
} from "@heroui/react";
import {
  HeroFileTextIcon as NewFile,
  HeroLinkIcon as ForwardIcon,
  HeroFileSpreadsheetIcon as CopyDocumentBulkIcon,
  HeroCloseIcon as CloseIcon,
  HeroAddNoteIcon as AddNoteBulkIcon,
  HeroZoomInIcon as PlusFilledIcon,
  HeroZoomOutIcon as Minus,
  HeroLoaderIcon as LoadingIcon,
  HeroListIcon as AlignVerticallyBoldIcon,
} from "../../../../components/common/HeroIcons";
import { toast } from "sonner";
import { WorksheetItem } from "@meraki/shared";
import { resolveDocumentUrl } from "../../../../components/common";

interface WorksheetStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  worksheet: WorksheetItem | null;
}

export const WorksheetStudioModal: React.FC<WorksheetStudioModalProps> = ({
  isOpen,
  onClose,
  worksheet,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  if (!worksheet) return null;

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.5));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleResetView = () => {
    setZoomLevel(1);
    setRotation(0);
  };

  const resolvedUrl = resolveDocumentUrl(worksheet.fileUrl);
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
    (resolvedUrl.toLowerCase().includes("pdf") ||
      resolvedUrl.startsWith("data:application/pdf"));

  const handleDownload = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isValidDoc) {
      toast.error("No file attached to this worksheet");
      return;
    }
    const link = document.createElement("a");
    link.href = resolvedUrl;
    link.download = `${worksheet.chapter || "Worksheet"}_Class${worksheet.className || ""}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading worksheet document...");
  };

  const handlePrint = () => {
    if (!isValidDoc) {
      toast.error("No file to print");
      return;
    }
    if (isPdf) {
      window.open(resolvedUrl, "_blank");
      return;
    }
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to print");
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>${worksheet.chapter || "Worksheet"} - Class ${worksheet.className}</title>
          <style>
            body { margin: 0; padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: sans-serif; }
            img { max-width: 100%; height: auto; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          </style>
        </head>
        <body>
          <h2>${worksheet.chapter || "Worksheet"} - Class ${worksheet.className}</h2>
          <p>${worksheet.title || ""}</p>
          <img src="${resolvedUrl}" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      placement="center"
      size="5xl"
      backdrop="blur"
      scrollBehavior="inside"
      classNames={{
        base: "rounded-3xl border border-zinc-800 bg-zinc-950 text-white max-h-[96vh] shadow-2xl overflow-hidden m-2 sm:m-auto",
        header: "border-b border-zinc-800/80 bg-zinc-900/90 backdrop-blur-md px-3.5 py-2.5 sm:px-6 sm:py-3.5",
      }}
    >
      <ModalContent>
        {/* Header */}
        <ModalHeader className="flex items-center justify-between gap-2 sm:gap-3 text-white">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-teal-500/15 text-teal-400 border border-teal-500/20 flex items-center justify-center shrink-0">
              <NewFile className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold font-heading truncate max-w-[140px] xs:max-w-[200px] sm:max-w-md">
                  {worksheet.chapter || "Worksheet"}
                </h2>
                <Chip
                  size="sm"
                  color="success"
                  variant="flat"
                  startContent={<AddNoteBulkIcon className="w-3 h-3" />}
                  className="font-mono font-bold text-[10px] h-5 hidden xs:inline-flex shrink-0"
                >
                  Class {worksheet.className}
                </Chip>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 font-mono truncate mt-0.5">
                {worksheet.title}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Button
              size="sm"
              variant="flat"
              onPress={handlePrint}
              className="bg-zinc-800 text-zinc-200 hover:bg-zinc-700 text-xs font-heading font-bold min-w-8 sm:min-w-0 px-2 sm:px-3 h-8"
              startContent={<CopyDocumentBulkIcon className="w-3.5 h-3.5" />}
            >
              <span className="hidden sm:inline">Print</span>
            </Button>
            <Button
              size="sm"
              color="primary"
              onPress={() => handleDownload()}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white text-xs font-heading font-bold shadow-xs min-w-8 sm:min-w-0 px-2 sm:px-3 h-8"
              startContent={<ForwardIcon className="w-3.5 h-3.5" />}
            >
              <span className="hidden sm:inline">Download</span>
            </Button>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              onPress={onClose}
              className="text-zinc-400 hover:text-white min-w-8 w-8 h-8 rounded-xl cursor-pointer"
              title="Close"
            >
              <CloseIcon className="w-4 h-4" />
            </Button>
          </div>
        </ModalHeader>

        {/* Body */}
        <ModalBody className="p-0 relative flex flex-col items-center justify-center bg-radial from-zinc-900 to-black overflow-hidden min-h-[300px] sm:min-h-[440px] max-h-[82vh]">
          <div className="w-full h-full flex items-center justify-center p-3 sm:p-6 overflow-auto max-h-[78vh] scrollbar-thin scrollbar-thumb-zinc-700">
            {isPdf && isValidDoc ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <iframe
                  src={resolvedUrl}
                  title={worksheet.chapter || "Worksheet"}
                  className="w-full min-h-[460px] sm:min-h-[580px] rounded-xl border border-zinc-800 bg-white"
                />
              </div>
            ) : isValidDoc ? (
              <div
                style={{
                  transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                  transition: "transform 0.2s cubic-bezier(0.2, 0, 0, 1)",
                }}
                className="origin-center transition-transform duration-200 ease-out flex items-center justify-center"
              >
                <img
                  src={resolvedUrl}
                  alt={worksheet.title}
                  className="max-h-[56vh] sm:max-h-[64vh] w-auto max-w-[88vw] sm:max-w-[80vw] rounded-xl object-contain shadow-2xl ring-1 ring-white/10 select-none mx-auto"
                />
              </div>
            ) : (
              <div className="text-center p-8 sm:p-12 space-y-3">
                <NewFile className="w-16 h-16 text-meraki-muted mx-auto opacity-40" />
                <h3 className="text-sm font-bold font-heading">No File Attached</h3>
                <p className="text-xs text-zinc-400">This worksheet does not have an attached PDF or scan.</p>
              </div>
            )}
          </div>

          {/* Floating Controls Toolbar */}
          {!isPdf && isValidDoc && (
            <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
              <ButtonGroup
                size="sm"
                variant="flat"
                className="bg-zinc-900/90 backdrop-blur-md p-1 rounded-2xl border border-zinc-700/80 shadow-2xl gap-0.5 text-zinc-300 ring-1 ring-white/10"
              >
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={handleZoomIn}
                  title="Zoom In"
                  className="text-zinc-300 hover:text-white min-w-8 w-8 h-8 rounded-xl"
                >
                  <PlusFilledIcon className="w-4 h-4" />
                </Button>
                <div className="flex items-center justify-center px-2 text-[11px] font-mono font-bold text-zinc-300 min-w-[42px] select-none">
                  {Math.round(zoomLevel * 100)}%
                </div>
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={handleZoomOut}
                  title="Zoom Out"
                  className="text-zinc-300 hover:text-white min-w-8 w-8 h-8 rounded-xl"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <div className="w-[1px] h-4 bg-zinc-700 self-center mx-0.5" />
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={handleRotate}
                  title="Rotate 90°"
                  className="text-zinc-300 hover:text-white min-w-8 w-8 h-8 rounded-xl"
                >
                  <LoadingIcon className="w-4 h-4" />
                </Button>
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={handleResetView}
                  title="Reset View"
                  className="text-zinc-300 hover:text-white min-w-8 w-8 h-8 rounded-xl"
                >
                  <AlignVerticallyBoldIcon className="w-4 h-4" />
                </Button>
              </ButtonGroup>
            </div>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default WorksheetStudioModal;
