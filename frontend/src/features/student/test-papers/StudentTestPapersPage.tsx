import React, { useState, useMemo } from "react";
import { Card, CardBody, Button } from "@heroui/react";
import { NewFile, ForwardIcon, CalendarBoldIcon, Lock } from "@heroui/shared-icons";
import { DataViewContainer } from "../../../components/common";
import { TableColumn, TestPaperItem, FilterOption, formatDateDMY } from "@meraki/shared";  
import { getSession } from "../../../lib/auth";
import { toast } from "sonner";
import { useStudentTestPapersQuery } from "./test-papers.queries";

const masterTestPapersDB: TestPaperItem[] = [
  // 9th
  {
    id: "tp9-1",
    className: "9th",
    testTitle: "C.T. #10 - Linear Equations & Coordinate Geometry",
    testType: "CT",
    subject: "Mathematics",
    totalMarks: 25,
    durationMinutes: 45,
    scheduledDate: "2026-11-18",
    status: "UPCOMING",
  },
  {
    id: "tp9-2",
    className: "9th",
    testTitle: "C.T. #9 - Force & Laws of Motion Numerical Test",
    testType: "CT",
    subject: "Science",
    totalMarks: 20,
    durationMinutes: 40,
    scheduledDate: "2026-11-10",
    status: "CONDUCTED",
  },

  // 10th
  {
    id: "tp10-1",
    className: "10th",
    testTitle: "C.T. #12 - Quadratic Equations High Level Test",
    testType: "CT",
    subject: "Mathematics",
    totalMarks: 25,
    durationMinutes: 45,
    scheduledDate: "2026-11-17",
    status: "UPCOMING",
  },
  {
    id: "tp10-2",
    className: "10th",
    testTitle: "G.T. #2 - Mid-Term Science & Math Complete Syllabus",
    testType: "GT",
    subject: "Composite",
    totalMarks: 100,
    durationMinutes: 180,
    scheduledDate: "2026-11-23",
    status: "UPCOMING",
  },

  // 12th
  {
    id: "tp12-1",
    className: "12th",
    testTitle: "C.T. #14 - Electromagnetic Induction Test Paper",
    testType: "CT",
    subject: "Physics",
    totalMarks: 35,
    durationMinutes: 60,
    scheduledDate: "2026-11-19",
    status: "UPCOMING",
  },
];

export default function StudentTestPapersPage() {
  const { user } = getSession();
  const studentClass = user?.className || "10th";

  const [filterType, setFilterType] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const { data: dbPapers = [], isLoading } = useStudentTestPapersQuery();

  const allPapers = useMemo(() => {
    if (dbPapers && dbPapers.length > 0) {
      return dbPapers;
    }
    return masterTestPapersDB;
  }, [dbPapers]);

  const classPapers = useMemo(() => {
    return allPapers.filter((p) => !p.className || p.className === studentClass || p.className === "ALL");
  }, [allPapers, studentClass]);

  const filtered = useMemo(() => {
    return classPapers.filter((t) => {
      const matchType = filterType === "ALL" || t.testType === filterType;
      const q = search.toLowerCase();
      const matchSearch =
        (t.testTitle && t.testTitle.toLowerCase().includes(q)) ||
        (t.title && t.title.toLowerCase().includes(q)) ||
        t.subject.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [classPapers, filterType, search]);

  const filterOptions: FilterOption[] = [
    { key: "ALL", label: "All Papers" },
    { key: "CT", label: "Class Tests (C.T.)" },
    { key: "GT", label: "Grand Tests (G.T.)" },
  ];

  const columns: TableColumn<TestPaperItem>[] = [
    {
      key: "testTitle",
      label: "Test Details",
      render: (item) => (
        <div>
          <span className="font-bold text-meraki-deep-teal dark:text-white block">
            {item.testTitle || item.title}
          </span>
          <span className="text-xs text-meraki-muted dark:text-zinc-400">
            {item.subject} • {item.totalMarks} Marks • {item.durationMinutes} Mins
          </span>
        </div>
      ),
    },
    {
      key: "testType",
      label: "Format",
      align: "center",
      render: (item) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
            item.testType === "GT"
              ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
              : "bg-meraki-teal/10 text-meraki-teal"
          }`}
        >
          {item.testType === "GT" ? "Grand Test" : "Class Test"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      render: (item) => (
        <span
          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
            item.status === "CONDUCTED"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
          }`}
        >
          {item.status || "SCHEDULED"}
        </span>
      ),
    },
    {
      key: "scheduledDate",
      label: "Date",
      align: "center",
      render: (item) => (
        <span className="text-xs font-mono text-meraki-deep-teal dark:text-zinc-300">
          {formatDateDMY(item.scheduledDate) || "TBA"}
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
          onPress={() => toast.success(`Downloading ${item.testTitle || item.title}`)}
        >
          Paper
        </Button>
      ),
    },
  ];

  const renderCard = (item: TestPaperItem) => (
    <Card
      key={item.id}
      shadow="none"
      className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/40 dark:hover:border-teal-500/40 rounded-2xl shadow-xs dark:shadow-none hover:shadow-md transition-all flex flex-col justify-between"
    >
      <CardBody className="p-4 sm:p-5 flex flex-col justify-between space-y-4 overflow-visible">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                item.testType === "GT"
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                  : "bg-meraki-teal/10 text-meraki-teal"
              }`}
            >
              {item.testType === "GT" ? "Grand Test" : "Class Test"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                item.status === "CONDUCTED"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
              }`}
            >
              {item.status}
            </span>
          </div>
          <h3 className="font-bold text-meraki-deep-teal dark:text-white mt-2 line-clamp-2 font-heading text-sm sm:text-base">
            {item.testTitle || item.title}
          </h3>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-1">
            Subject: {item.subject} • {item.totalMarks} Marks • {item.durationMinutes} mins
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-meraki-muted dark:text-zinc-400">
            <CalendarBoldIcon width={13} height={13} />
            <span className="font-mono">{formatDateDMY(item.scheduledDate)}</span>
          </div>
          <Button
            size="sm"
            variant="flat"
            className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal font-bold h-8 px-3 text-xs rounded-xl border-none"
            startContent={<ForwardIcon width={13} height={13} />}
            onPress={() => toast.success(`Downloading ${item.testTitle || item.title}`)}
          >
            Download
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
              <NewFile className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Class {studentClass} Test Papers & Question Bank
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
            Question papers and upcoming test schedules for Class {studentClass}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-meraki-soft-lavender border border-purple-200/60 text-meraki-lavender text-xs font-bold shrink-0 font-heading">
          <Lock fill="currentColor" className="w-3.5 h-3.5 text-meraki-lavender" />
          <span>Locked: Class {studentClass}</span>
        </div>
      </div>

      {/* Unified DataView Container */}
      <DataViewContainer<TestPaperItem>
        data={filtered}
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search test papers or subjects..."
        itemCountLabel={`${filtered.length} test ${
          filtered.length === 1 ? "paper" : "papers"
        }`}
        filterOptions={filterOptions}
        activeFilter={filterType}
        onFilterChange={setFilterType}
        columns={columns}
        renderCard={renderCard}
        emptyTitle="No test papers found"
        emptyDescription="There are currently no question papers matching your selected criteria."
      />
    </div>
  );
}
