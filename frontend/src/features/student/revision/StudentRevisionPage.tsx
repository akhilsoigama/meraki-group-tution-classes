import React, { useState, useMemo } from "react";
import { Card, CardBody, Button, Chip } from "@heroui/react";
import { AddNoteBulkIcon, ForwardIcon, Lock } from "@heroui/shared-icons";
import { toast } from "sonner";
import { getSession } from "../../../lib/auth";
import { DataViewContainer } from "../../../components/common";
import { TableColumn, RevisionNoteItem, FilterOption } from "@meraki/shared";
import { useStudentRevisionQuery } from "./revision.queries";

const masterRevisionDB: RevisionNoteItem[] = [
  // 9th
  {
    id: "r9-1",
    className: "9th",
    subject: "Mathematics",
    title: "All Number Systems & Polynomials Identities Cheat Sheet",
    type: "FORMULA_SHEET",
    pages: 3,
  },
  {
    id: "r9-2",
    className: "9th",
    subject: "Science",
    title: "Motion Equations & Force Laws Mind Map",
    type: "MIND_MAP",
    pages: 4,
  },

  // 10th
  {
    id: "r10-1",
    className: "10th",
    subject: "Mathematics",
    title: "Trigonometry Identities & Height-Distance Tricks",
    type: "FORMULA_SHEET",
    pages: 3,
  },
  {
    id: "r10-2",
    className: "10th",
    subject: "Science",
    title: "Chemical Reactions Types & Balancing Chart",
    type: "MIND_MAP",
    pages: 4,
  },

  // 12th
  {
    id: "r12-1",
    className: "12th",
    subject: "Physics",
    title: "Ray & Wave Optics Complete Formula Sheet",
    type: "FORMULA_SHEET",
    pages: 5,
  },
  {
    id: "r12-2",
    className: "12th",
    subject: "Chemistry",
    title: "Organic Chemistry Reactions & Reagents Mindmap",
    type: "MIND_MAP",
    pages: 6,
  },
];

export default function StudentRevisionPage() {
  const { user } = getSession();
  const studentClass = user?.className || "10th";

  const [filterType, setFilterType] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const { data: dbNotes = [], isLoading } = useStudentRevisionQuery();

  // Combine database revision materials with masterRevisionDB fallback
  const allNotes = useMemo(() => {
    if (dbNotes && dbNotes.length > 0) {
      return dbNotes;
    }
    return masterRevisionDB;
  }, [dbNotes]);

  // Strictly filter by enrolled class
  const classRevision = useMemo(() => {
    return allNotes.filter((r) => !r.className || r.className === studentClass || r.className === "ALL");
  }, [allNotes, studentClass]);

  const filtered = useMemo(() => {
    return classRevision.filter((r) => {
      const matchType = filterType === "ALL" || r.type === filterType;
      const q = search.toLowerCase();
      const matchSearch =
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [classRevision, filterType, search]);

  const filterOptions: FilterOption[] = [
    { key: "ALL", label: "All Materials" },
    { key: "FORMULA_SHEET", label: "Formula Sheets" },
    { key: "MIND_MAP", label: "Mind Maps" },
    { key: "DOUBT_SUMMARY", label: "Doubt Summaries" },
  ];

  const columns: TableColumn<RevisionNoteItem>[] = [
    {
      key: "title",
      label: "Material Title",
      render: (item) => (
        <div>
          <span className="font-bold text-meraki-deep-teal dark:text-white block">
            {item.title}
          </span>
          <span className="text-xs text-meraki-muted dark:text-zinc-400">
            {item.subject} • {item.pages || 1} Pages
          </span>
        </div>
      ),
    },
    {
      key: "type",
      label: "Format Type",
      align: "center",
      render: (item) => (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-meraki-soft-lavender dark:bg-purple-950/60 text-meraki-lavender dark:text-purple-300">
          {item.type === "FORMULA_SHEET"
            ? "Formula Sheet"
            : item.type === "MIND_MAP"
            ? "Mind Map"
            : "Doubt Summary"}
        </span>
      ),
    },
    {
      key: "subject",
      label: "Subject",
      align: "center",
      render: (item) => (
        <span className="text-xs font-semibold text-meraki-deep-teal dark:text-zinc-300">
          {item.subject}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Download",
      align: "right",
      render: (item) => (
        <Button
          size="sm"
          variant="flat"
          className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal font-bold h-8 px-3 text-xs rounded-xl border-none"
          startContent={<ForwardIcon width={13} height={13} />}
          onPress={() => toast.success(`Downloading ${item.title}`)}
        >
          PDF
        </Button>
      ),
    },
  ];

  const renderCard = (item: RevisionNoteItem) => (
    <Card
      key={item.id}
      shadow="none"
      className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/40 dark:hover:border-teal-500/40 rounded-2xl shadow-xs dark:shadow-none hover:shadow-md transition-all flex flex-col justify-between"
    >
      <CardBody className="p-4 sm:p-5 flex flex-col justify-between space-y-4 overflow-visible">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-lavender bg-meraki-soft-lavender dark:bg-purple-950/60 dark:text-purple-300 px-2 py-0.5 rounded-md">
              {item.type === "FORMULA_SHEET"
                ? "Formula Sheet"
                : item.type === "MIND_MAP"
                ? "Mind Map"
                : "Doubt Summary"}
            </span>
            <span className="text-[11px] font-mono text-meraki-muted">
              {item.pages || 1} pages
            </span>
          </div>
          <h3 className="font-bold text-meraki-deep-teal dark:text-white mt-2 line-clamp-2 font-heading text-sm sm:text-base">
            {item.title}
          </h3>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-1">
            Subject: {item.subject}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-meraki-deep-teal dark:text-zinc-300">
            Class {item.className}
          </span>
          <Button
            size="sm"
            variant="flat"
            className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal font-bold h-8 px-3 text-xs rounded-xl border-none"
            startContent={<ForwardIcon width={13} height={13} />}
            onPress={() => toast.success(`Downloading ${item.title}`)}
          >
            Download PDF
          </Button>
        </div>
      </CardBody>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <AddNoteBulkIcon className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Class {studentClass} Revision & Formula Sheets
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
            Handy formula cheat sheets, concept mind maps, and doubt summaries for Slot 2 Revision
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-meraki-soft-lavender dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60 text-meraki-lavender dark:text-purple-300 text-xs font-bold shrink-0">
          <Lock fill="currentColor" className="w-3.5 h-3.5 text-meraki-lavender" />
          <span>Locked: Class {studentClass} Enrolled</span>
        </div>
      </div>

      <DataViewContainer<RevisionNoteItem>
        data={filtered}
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search sheets, formulas, or subjects..."
        itemCountLabel={`${filtered.length} revision ${
          filtered.length === 1 ? "sheet" : "sheets"
        }`}
        filterOptions={filterOptions}
        activeFilter={filterType}
        onFilterChange={setFilterType}
        columns={columns}
        renderCard={renderCard}
        emptyTitle="No revision sheets found"
        emptyDescription="There are currently no revision materials matching your selected filters."
      />
    </div>
  );
}
