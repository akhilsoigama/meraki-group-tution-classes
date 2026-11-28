import React, { useState, useMemo } from "react";
import { Card, CardBody, Button } from "@heroui/react";
import { LoadingIcon, EyeIcon } from "@heroui/shared-icons";
import { toast } from "sonner";
import { getSession } from "../../../lib/auth";
import { useStudentWorksheetsQuery as useWorksheetsQuery } from "./worksheets.queries";
import { DataViewContainer } from "../../../components/common";
import { TableColumn, WorksheetItem } from "@meraki/shared";
import { WorksheetStudioModal } from "../../admin/worksheets/components";

export default function StudentWorksheetsPage() {
  const { user } = getSession();
  const studentClass = user?.className || "10th";
  const [search, setSearch] = useState("");
  const [previewWorksheet, setPreviewWorksheet] = useState<WorksheetItem | null>(null);

  const { data: worksheets = [], isLoading, refetch } = useWorksheetsQuery(studentClass);

  const filtered = useMemo(() => {
    return worksheets.filter((w: any) => {
      const q = search.toLowerCase();
      return (
        (w.chapter && w.chapter.toLowerCase().includes(q)) ||
        (w.title && w.title.toLowerCase().includes(q))
      );
    });
  }, [worksheets, search]);

  const columns: TableColumn<WorksheetItem>[] = [
    {
      key: "chapter",
      label: "Chapter",
      render: (item) => (
        <span className="font-bold text-meraki-deep-teal dark:text-white">
          {item.chapter || "—"}
        </span>
      ),
    },
    {
      key: "title",
      label: "Topic / Description",
      render: (item) => (
        <span className="text-meraki-muted dark:text-zinc-400">
          {item.title}
        </span>
      ),
    },
    {
      key: "className",
      label: "Class",
      align: "center",
      render: (item) => (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300">
          Class {item.className}
        </span>
      ),
    },
    {
      key: "fileSize",
      label: "Size",
      align: "center",
      render: (item) => (
        <span className="text-[10px] font-mono text-meraki-muted">
          {item.fileSize || "PDF"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Action",
      align: "right",
      render: (item) => (
        <Button
          size="sm"
          variant="flat"
          startContent={<EyeIcon className="w-3.5 h-3.5" />}
          className="rounded-xl font-bold text-xs bg-meraki-teal/15 text-meraki-teal hover:bg-meraki-teal/25 dark:bg-teal-950/70 dark:text-teal-300 border-none h-8 px-3 cursor-pointer"
          onPress={() => {
            if (item.fileUrl) {
              setPreviewWorksheet(item);
            } else {
              toast.info(`No document attached for "${item.chapter}"`);
            }
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <>
      <DataViewContainer<WorksheetItem>
      title={`Class ${studentClass} Worksheets`}
      subtitle="Chapter-wise practice problem sets and question sheets"
      badge={`${filtered.length} Sheets`}
      actionButton={
        <Button
          size="sm"
          variant="flat"
          onPress={() => refetch()}
          isLoading={isLoading}
          className="bg-slate-100 hover:bg-slate-200 text-meraki-deep-teal dark:bg-zinc-800 dark:text-zinc-200 font-semibold h-9 px-3 text-xs rounded-xl border-none shadow-xs dark:shadow-none"
          startContent={!isLoading && <LoadingIcon width={14} height={14} />}
        >
          Refresh
        </Button>
      }
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search chapter or topic..."
      items={filtered}
      isLoading={isLoading}
      columns={columns}
      keyExtractor={(item) => item.id}
      emptyTitle="No worksheets available"
      emptyDescription={
        search
          ? "No worksheets match your search criteria."
          : `Your teachers will upload Class ${studentClass} chapter worksheets here soon.`
      }
      renderCard={(item) => (
        <Card
          key={item.id}
          isPressable
          onPress={() => {
            if (item.fileUrl) {
              setPreviewWorksheet(item);
            } else {
              toast.info(`No document attached for "${item.chapter}"`);
            }
          }}
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-xs dark:shadow-none hover:border-meraki-teal/50 hover:shadow-md transition-all duration-200 text-left"
        >
          <CardBody className="p-5 flex flex-col justify-between space-y-3.5">
            <div>
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 font-heading">
                  Class {item.className}
                </span>
                <span className="text-[10px] text-meraki-muted dark:text-zinc-500 font-mono shrink-0">
                  {item.fileSize ? item.fileSize : "PDF"}
                </span>
              </div>

              <h3
                className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white font-heading line-clamp-1"
                title={item.chapter}
              >
                {item.chapter}
              </h3>
              <p
                className="text-[11px] text-meraki-muted dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed"
                title={item.title}
              >
                {item.title}
              </p>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
              <Button
                size="sm"
                fullWidth
                variant="flat"
                startContent={<EyeIcon className="w-3.5 h-3.5 shrink-0" />}
                className="w-full rounded-xl font-bold text-xs bg-meraki-teal/15 text-meraki-teal hover:bg-meraki-teal/25 dark:bg-teal-950/70 dark:text-teal-300 border-none h-8 px-3 cursor-pointer"
                onPress={() => {
                  if (item.fileUrl) {
                    setPreviewWorksheet(item);
                  } else {
                    toast.info(`No document attached for "${item.chapter}"`);
                  }
                }}
              >
                View Worksheet
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    />
    <WorksheetStudioModal
      isOpen={Boolean(previewWorksheet)}
      onClose={() => setPreviewWorksheet(null)}
      worksheet={previewWorksheet}
    />
    </>
  );
}
