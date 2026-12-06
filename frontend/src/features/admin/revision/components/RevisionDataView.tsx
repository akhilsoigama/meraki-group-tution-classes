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
  AddNoteBulkIcon,
  ForwardIcon,
  Plus,
  EllipsisIcon,
  DeleteIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import {
  CommonCardView,
  CommonTableView,
} from "../../../../components/common";
import { RevisionNoteItem } from "@meraki/shared";

interface RevisionDataViewProps {
  data: RevisionNoteItem[];
  isLoading: boolean;
  viewMode: "card" | "table";
  search: string;
  onDelete: (item: RevisionNoteItem) => void;
  onAddNew: () => void;
}

export const RevisionDataView: React.FC<RevisionDataViewProps> = ({
  data,
  isLoading,
  viewMode,
  search,
  onDelete,
  onAddNew,
}) => {
  const handleDownload = (r: RevisionNoteItem) => {
    if (!r.fileUrl) {
      toast.error("No PDF attached to this revision sheet");
      return;
    }
    const link = document.createElement("a");
    link.href = r.fileUrl;
    link.download = `${(r.title || "Revision_Note").replace(/\s+/g, "_")}_Class${r.className || ""}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Downloading ${r.title}...`);
  };

  const emptyContent = (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border dark:border-zinc-800 shadow-2xs">
      <div className="w-14 h-14 rounded-2xl bg-meraki-soft-lavender text-meraki-lavender flex items-center justify-center mb-3">
        <AddNoteBulkIcon width={28} height={28} fill="currentColor" />
      </div>
      <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
        {search ? "No Revision Materials Found" : "No Revision Materials Uploaded Yet"}
      </h3>
      <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mt-1 mb-4 leading-relaxed">
        {search
          ? "No revision sheets match your current filter or search criteria."
          : "No formula sheets or concept mind maps uploaded yet. Click below to add your first material."}
      </p>
      <Button
        size="sm"
        onPress={onAddNew}
        startContent={<Plus fill="currentColor" width={15} height={15} />}
        className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs h-9 px-4 font-heading shadow-xs cursor-pointer"
      >
        Add First Revision Sheet
      </Button>
    </div>
  );

  if (viewMode === "card") {
    return (
      <CommonCardView<RevisionNoteItem>
        data={data}
        isLoading={isLoading}
        emptyContent={emptyContent}
        rowKey={(r) => r.id}
        renderCard={(r) => (
          <Card
            key={r.id}
            className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4.5 shadow-xs hover:border-meraki-teal/40 dark:hover:border-zinc-700 hover:shadow-md transition-all text-left flex flex-col justify-between h-full group"
          >
            <div className="space-y-3 w-full">
              {/* Top Row: Type & Class + 3-Dots Dropdown */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-lavender bg-meraki-soft-lavender dark:bg-purple-950/60 dark:text-purple-300 px-2.5 py-1 rounded-lg font-heading">
                    {r.type === "FORMULA_SHEET"
                      ? "Formula Sheet"
                      : r.type === "MIND_MAP"
                      ? "Mind Map"
                      : "Doubt Summary"}
                  </span>
                  <span className="font-mono text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 bg-meraki-soft-lavender/40 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                    Class {r.className}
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
                  <DropdownMenu aria-label="Revision Actions">
                    {r.fileUrl ? (
                      <DropdownItem
                        key="download"
                        startContent={<ForwardIcon width={14} height={14} className="text-zinc-500" />}
                        onPress={() => handleDownload(r)}
                      >
                        Download PDF
                      </DropdownItem>
                    ) : null}
                    <DropdownItem
                      key="delete"
                      color="danger"
                      className="text-danger"
                      startContent={<DeleteIcon width={14} height={14} />}
                      onPress={() => onDelete(r)}
                    >
                      Delete Material
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>

              {/* Title & Subject */}
              <div>
                <h3
                  className="font-extrabold text-base text-meraki-deep-teal dark:text-white line-clamp-1 font-heading group-hover:text-meraki-teal dark:group-hover:text-teal-400 transition-colors"
                  title={r.title}
                >
                  {r.title}
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400 font-medium mt-1 flex items-center gap-1.5 break-words">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">{r.subject}</span>
                  <span>•</span>
                  <span>{r.pages || 1} Pages</span>
                </p>
              </div>
            </div>

            {/* Bottom Row: Clean Single Line Metadata Only */}
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between w-full">
              <span className="font-heading font-bold text-xs text-meraki-deep-teal dark:text-zinc-300">
                Slot 2 Revision
              </span>
              <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                PDF Document
              </span>
            </div>
          </Card>
        )}
      />
    );
  }

  return (
    <CommonTableView<RevisionNoteItem>
      data={data}
      isLoading={isLoading}
      rowKey={(r) => r.id}
      ariaLabel="Revision Materials Table"
      emptyContent={emptyContent}
      columns={[
        {
          key: "title",
          label: "Material Title",
          renderCell: (r: RevisionNoteItem) => (
            <div className="flex items-center gap-2.5 py-0.5 max-w-[360px]">
              <div className="w-8 h-8 rounded-lg bg-meraki-soft-lavender text-meraki-lavender font-extrabold flex items-center justify-center font-heading text-xs shrink-0">
                <AddNoteBulkIcon width={14} height={14} fill="currentColor" />
              </div>
              <div className="min-w-0 flex-1">
                <span
                  className="font-bold text-xs text-zinc-900 dark:text-white block font-heading truncate"
                  title={r.title}
                >
                  {r.title}
                </span>
                <span
                  className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 block truncate"
                  title={`${r.subject} • ${r.pages || 1} Pages`}
                >
                  {r.subject} • {r.pages || 1} Pages
                </span>
              </div>
            </div>
          ),
        },
        {
          key: "type",
          label: "Format Type",
          renderCell: (r: RevisionNoteItem) => (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-meraki-soft-lavender dark:bg-purple-950/60 text-meraki-lavender dark:text-purple-300 font-heading">
              {r.type === "FORMULA_SHEET"
                ? "Formula Sheet"
                : r.type === "MIND_MAP"
                ? "Mind Map"
                : "Doubt Summary"}
            </span>
          ),
        },
        {
          key: "className",
          label: "Class",
          align: "center",
          renderCell: (r: RevisionNoteItem) => (
            <Chip size="sm" variant="flat" className="font-bold text-xs bg-meraki-teal/10 text-meraki-teal">
              Class {r.className}
            </Chip>
          ),
        },
        {
          key: "download",
          label: "PDF Material",
          align: "center",
          renderCell: (r: RevisionNoteItem) => (
            r.fileUrl ? (
              <Button
                size="sm"
                variant="flat"
                className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal font-bold h-7 px-2.5 text-xs rounded-lg cursor-pointer"
                startContent={<ForwardIcon width={13} height={13} />}
                onPress={() => handleDownload(r)}
              >
                Download PDF
              </Button>
            ) : (
              <span className="text-xs text-zinc-400 font-mono">No PDF</span>
            )
          ),
        },
      ]}
      rowActions={(r) => ({
        onCreateNew: onAddNew,
        onDelete: () => onDelete(r),
        createLabel: "Upload New Revision Sheet",
        deleteLabel: "Delete Revision Sheet",
      })}
    />
  );
};

export default RevisionDataView;
