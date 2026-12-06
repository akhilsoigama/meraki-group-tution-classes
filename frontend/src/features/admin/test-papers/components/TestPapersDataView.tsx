import React from "react";
import {
  Card,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Chip,
} from "@heroui/react";
import {
  NewFile,
  ForwardIcon,
  Plus,
  CalendarBoldIcon,
  EllipsisIcon,
  DeleteIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import {
  CommonCardView,
  CommonTableView,
} from "../../../../components/common";
import { TestPaperItem, formatDateDMY } from "@meraki/shared";

interface TestPapersDataViewProps {
  data: TestPaperItem[];
  isLoading: boolean;
  viewMode: "card" | "table";
  search: string;
  onDelete: (item: TestPaperItem) => void;
  onAddNew: () => void;
}

export const TestPapersDataView: React.FC<TestPapersDataViewProps> = ({
  data,
  isLoading,
  viewMode,
  search,
  onDelete,
  onAddNew,
}) => {
  const handleDownload = (t: TestPaperItem) => {
    if (!t.fileUrl) {
      toast.error("No question paper PDF attached to this test");
      return;
    }
    const link = document.createElement("a");
    link.href = t.fileUrl;
    link.download = `${(t.testTitle || t.title || "Test_Paper").replace(/\s+/g, "_")}_Class${t.className || ""}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Downloading ${t.testTitle || t.title}...`);
  };

  const emptyContent = (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border dark:border-zinc-800 shadow-2xs">
      <div className="w-14 h-14 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center mb-3">
        <NewFile size={28} fill="currentColor" />
      </div>
      <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
        {search ? "No Test Papers Found" : "No Test Papers Uploaded Yet"}
      </h3>
      <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mt-1 mb-4 leading-relaxed">
        {search
          ? "No question papers match your current filter or search criteria."
          : "No official class test or mock exam papers uploaded yet. Click below to add your first question paper."}
      </p>
      <Button
        size="sm"
        onPress={onAddNew}
        startContent={<Plus fill="currentColor" size={15} />}
        className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs h-9 px-4 font-heading shadow-xs cursor-pointer"
      >
        Upload First Question Paper
      </Button>
    </div>
  );

  if (viewMode === "card") {
    return (
      <CommonCardView<TestPaperItem>
        data={data}
        isLoading={isLoading}
        emptyContent={emptyContent}
        rowKey={(t) => t.id}
        renderCard={(t) => (
          <Card
            key={t.id}
            className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4.5 shadow-xs hover:border-meraki-teal/40 dark:hover:border-zinc-700 hover:shadow-md transition-all text-left flex flex-col justify-between h-full group"
          >
            <div className="space-y-3 w-full">
              {/* Top Row: Type & Status + 3-Dots Menu */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full font-heading ${
                      t.testType === "GT"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300"
                    }`}
                  >
                    {t.testType === "CT" ? "Daily Test (C.T.)" : "Grand Test (G.T.)"}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      t.status === "CONDUCTED"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                    }`}
                  >
                    {t.status || "Upcoming"}
                  </span>
                </div>

                <Dropdown placement="bottom-end">
                  <DropdownTrigger>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      aria-label="Actions"
                      className="w-7 h-7 min-w-7 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg"
                    >
                      <EllipsisIcon width={15} height={15} />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu aria-label="Test Paper Actions">
                    {t.fileUrl ? (
                      <DropdownItem
                        key="download"
                        startContent={<ForwardIcon width={14} height={14} className="text-zinc-500" />}
                        onPress={() => handleDownload(t)}
                      >
                        Download Question Paper
                      </DropdownItem>
                    ) : null}
                    <DropdownItem
                      key="delete"
                      color="danger"
                      className="text-danger"
                      startContent={<DeleteIcon width={14} height={14} />}
                      onPress={() => onDelete(t)}
                    >
                      Delete Question Paper
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>

              {/* Title & Subject/Class/Marks */}
              <div>
                <h3
                  className="font-bold text-sm sm:text-base text-meraki-deep-teal dark:text-white font-heading line-clamp-1 group-hover:text-meraki-teal dark:group-hover:text-teal-400 transition-colors"
                  title={t.testTitle || t.title || "Official Test Paper"}
                >
                  {t.testTitle || t.title || "Official Test Paper"}
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-1 flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">{t.subject}</span>
                  <span>•</span>
                  <span>Class {t.className}</span>
                  <span>•</span>
                  <span>{t.totalMarks} Marks</span>
                  <span>•</span>
                  <span>{t.durationMinutes} mins</span>
                </p>
              </div>
            </div>

            {/* Bottom Row: Clean Date & Metadata only (No extra buttons) */}
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5 text-xs text-meraki-muted dark:text-zinc-400 font-mono">
                <CalendarBoldIcon width={13} height={13} className="text-meraki-teal shrink-0" />
                <span>{formatDateDMY(t.scheduledDate) || "Date TBD"}</span>
              </div>
              <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                Official Paper
              </span>
            </div>
          </Card>
        )}
      />
    );
  }

  return (
    <CommonTableView<TestPaperItem>
      data={data}
      isLoading={isLoading}
      rowKey={(t) => t.id}
      ariaLabel="Test Papers Table"
      emptyContent={emptyContent}
      columns={[
        {
          key: "testTitle",
          label: "Test Title / Paper",
          renderCell: (t: TestPaperItem) => (
            <div className="flex items-center gap-2.5 py-0.5 max-w-[360px]">
              <div className="w-8 h-8 rounded-lg bg-meraki-teal/10 text-meraki-teal font-extrabold flex items-center justify-center font-heading text-xs shrink-0">
                <NewFile size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <span
                  className="font-bold text-xs text-zinc-900 dark:text-white block font-heading truncate"
                  title={t.testTitle}
                >
                  {t.testTitle}
                </span>
                <span
                  className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 block truncate"
                  title={`${t.subject} • ${t.totalMarks} Marks • ${t.durationMinutes} Mins`}
                >
                  {t.subject} • {t.totalMarks} Marks • {t.durationMinutes} Mins
                </span>
              </div>
            </div>
          ),
        },
        {
          key: "testType",
          label: "Evaluation Type",
          renderCell: (t: TestPaperItem) => (
            <Chip
              size="sm"
              variant="flat"
              className={`font-heading font-bold text-xs ${
                t.testType === "CT"
                  ? "bg-meraki-teal/10 text-meraki-teal"
                  : "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
              }`}
            >
              {t.testType === "CT" ? "Daily Test (C.T.)" : "Grand Test (G.T.)"}
            </Chip>
          ),
        },
        {
          key: "className",
          label: "Class",
          align: "center",
          renderCell: (t: TestPaperItem) => (
            <Chip size="sm" variant="flat" className="font-bold text-xs bg-meraki-teal/10 text-meraki-teal">
              Class {t.className}
            </Chip>
          ),
        },
        {
          key: "scheduledDate",
          label: "Scheduled Date",
          align: "center",
          renderCell: (t: TestPaperItem) => (
            <span className="text-xs text-zinc-600 dark:text-zinc-300 font-mono">
              {formatDateDMY(t.scheduledDate)}
            </span>
          ),
        },
        {
          key: "download",
          label: "Paper PDF",
          align: "center",
          renderCell: (t: TestPaperItem) => (
            t.fileUrl ? (
              <Button
                size="sm"
                variant="flat"
                className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal font-bold h-7 px-2.5 text-xs rounded-lg cursor-pointer"
                startContent={<ForwardIcon width={13} height={13} />}
                onPress={() => handleDownload(t)}
              >
                Download PDF
              </Button>
            ) : (
              <span className="text-xs text-zinc-400 font-mono">No PDF</span>
            )
          ),
        },
      ]}
      rowActions={(t) => ({
        onCreateNew: onAddNew,
        onDelete: () => onDelete(t),
        createLabel: "Upload New Question Paper",
        deleteLabel: "Delete Question Paper",
      })}
    />
  );
};

export default TestPapersDataView;
