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
  HeroFileTextIcon as NewFile,
  HeroEyeIcon as EyeIcon,
  HeroPlusIcon as Plus,
  HeroAddNoteIcon as AddNoteBulkIcon,
  HeroMoreVerticalIcon as EllipsisIcon,
  HeroEditIcon as EditIcon,
  HeroDeleteIcon as DeleteIcon,
} from "../../../../components/common/HeroIcons";
import {
  CommonCardView,
  CommonTableView,
} from "../../../../components/common";
import { WorksheetItem } from "@meraki/shared";

interface WorksheetsDataViewProps {
  data: WorksheetItem[];
  isLoading: boolean;
  viewMode: "card" | "table";
  search: string;
  onEdit: (item: WorksheetItem) => void;
  onDelete: (item: WorksheetItem) => void;
  onPreview: (item: WorksheetItem) => void;
  onAddNew: () => void;
}

export const WorksheetsDataView: React.FC<WorksheetsDataViewProps> = ({
  data,
  isLoading,
  viewMode,
  search,
  onEdit,
  onDelete,
  onPreview,
  onAddNew,
}) => {
  const emptyContent = (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border dark:border-zinc-800 shadow-2xs">
      <div className="w-14 h-14 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center mb-3">
        <NewFile size={28} fill="currentColor" />
      </div>
      <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
        {search ? "No Worksheets Found" : "No Worksheets Uploaded Yet"}
      </h3>
      <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mt-1 mb-4 leading-relaxed">
        {search
          ? "No worksheets match your current filter or search criteria."
          : "No chapter practice problem sheets uploaded yet. Click below to add your first worksheet."}
      </p>
      <Button
        size="sm"
        onPress={onAddNew}
        startContent={<Plus fill="currentColor" size={15} />}
        className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs h-9 px-4 font-heading shadow-xs cursor-pointer"
      >
        Upload First Worksheet
      </Button>
    </div>
  );

  if (viewMode === "card") {
    return (
      <CommonCardView<WorksheetItem>
        data={data}
        isLoading={isLoading}
        emptyContent={emptyContent}
        rowKey={(w) => w.id}
        renderCard={(w) => (
          <Card
            key={w.id}
            className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4.5 shadow-xs hover:border-meraki-teal/40 dark:hover:border-zinc-700 hover:shadow-md transition-all text-left flex flex-col justify-between h-full group"
          >
            <div className="space-y-3 w-full">
              {/* Top Row: Class & Size + 3-Dots Dropdown */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 bg-meraki-soft-lavender/40 dark:bg-zinc-800 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                    <AddNoteBulkIcon width={13} height={13} fill="currentColor" className="text-meraki-teal dark:text-teal-400" />
                    Class {w.className}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-meraki-muted dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                    {w.fileSize || "PDF"}
                  </span>
                </div>

                {/* Only 3-Dots Menu */}
                <Dropdown placement="bottom-end">
                  <DropdownTrigger>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      aria-label="Actions"
                      className="w-7 h-7 min-w-7 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
                    >
                      <EllipsisIcon width={15} height={15} />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu aria-label="Worksheet Actions">
                    {w.fileUrl ? (
                      <DropdownItem
                        key="preview"
                        startContent={<EyeIcon width={14} height={14} className="text-zinc-500" />}
                        onPress={() => onPreview(w)}
                      >
                        Preview Worksheet
                      </DropdownItem>
                    ) : null}
                    <DropdownItem
                      key="edit"
                      startContent={<EditIcon width={14} height={14} className="text-zinc-500" />}
                      onPress={() => onEdit(w)}
                    >
                      Edit Worksheet
                    </DropdownItem>
                    <DropdownItem
                      key="delete"
                      color="danger"
                      className="text-danger"
                      startContent={<DeleteIcon width={14} height={14} />}
                      onPress={() => onDelete(w)}
                    >
                      Delete Worksheet
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>

              {/* Chapter & Description */}
              <div>
                <h3
                  className="font-extrabold text-base text-meraki-deep-teal dark:text-white line-clamp-1 font-heading group-hover:text-meraki-teal dark:group-hover:text-teal-400 transition-colors"
                  title={w.chapter}
                >
                  {w.chapter}
                </h3>
                <p
                  className="text-xs text-meraki-muted dark:text-zinc-400 font-medium mt-1 line-clamp-2 leading-relaxed break-words"
                  title={w.title}
                >
                  {w.title}
                </p>
              </div>
            </div>

            {/* Bottom Row: Clean Single Line Metadata Only */}
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between w-full">
              <span className="font-heading font-bold text-xs text-meraki-deep-teal dark:text-zinc-300">
                Practice Sheet
              </span>
              <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                {w.fileSize || "Ready"}
              </span>
            </div>
          </Card>
        )}
      />
    );
  }

  return (
    <CommonTableView<WorksheetItem>
      data={data}
      isLoading={isLoading}
      rowKey={(w) => w.id}
      ariaLabel="Worksheets Table"
      emptyContent={emptyContent}
      columns={[
        {
          key: "chapter",
          label: "Chapter",
          renderCell: (w: WorksheetItem) => (
            <div className="flex items-center gap-2.5 py-0.5 max-w-[220px]">
              <div className="w-8 h-8 rounded-lg bg-meraki-teal/10 text-meraki-teal font-extrabold flex items-center justify-center font-heading text-xs shrink-0">
                <AddNoteBulkIcon width={14} height={14} fill="currentColor" />
              </div>
              <div className="min-w-0 flex-1">
                <span
                  className="font-bold text-xs text-zinc-900 dark:text-white block font-heading truncate"
                  title={w.chapter || "—"}
                >
                  {w.chapter || "—"}
                </span>
                <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                  Class {w.className}
                </span>
              </div>
            </div>
          ),
        },
        {
          key: "title",
          label: "Topic / Description",
          renderCell: (w: WorksheetItem) => (
            <span
              className="text-xs text-meraki-muted dark:text-zinc-400 font-medium block truncate max-w-[340px]"
              title={w.title}
            >
              {w.title}
            </span>
          ),
        },
        {
          key: "className",
          label: "Class & File",
          renderCell: (w: WorksheetItem) => (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Chip size="sm" variant="flat" className="font-bold text-xs bg-meraki-teal/10 text-meraki-teal">
                Class {w.className}
              </Chip>
              {w.fileSize && (
                <Chip size="sm" variant="bordered" className="text-[10px] font-mono border-slate-200 dark:border-zinc-700">
                  {w.fileSize}
                </Chip>
              )}
            </div>
          ),
        },
        {
          key: "preview",
          label: "PDF Document",
          align: "center",
          renderCell: (w: WorksheetItem) => (
            w.fileUrl ? (
              <Button
                size="sm"
                variant="flat"
                className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal font-bold h-7 px-2.5 text-xs rounded-lg cursor-pointer"
                startContent={<EyeIcon width={13} height={13} />}
                onPress={() => onPreview(w)}
              >
                View PDF
              </Button>
            ) : (
              <span className="text-xs text-zinc-400 font-mono">No PDF</span>
            )
          ),
        },
      ]}
      rowActions={(w) => ({
        onEdit: () => onEdit(w),
        onCreateNew: onAddNew,
        onDelete: () => onDelete(w),
        editLabel: "Edit Worksheet",
        createLabel: "Upload New Worksheet",
        deleteLabel: "Delete Worksheet",
      })}
    />
  );
};

export default WorksheetsDataView;
