import React, { useState, useMemo, useRef } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Skeleton,
  useDisclosure,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  CardFooter,
  Chip,
  Tabs,
  Tab,
} from "@heroui/react";
import {
  NewFile,
  AddNoteBulkIcon,
  EyeIcon,
  ForwardIcon,
  DeleteIcon,
  Camera,
  CloseIcon,
  CopyDocumentBulkIcon,
  PlusFilledIcon,
  Minus,
  LoadingIcon,
  AlignVerticallyBoldIcon,
  ChevronRightIcon,
  CheckIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import { SEOHead } from "../../../components/common/SEOHead";
import {
  CommonSearchBar,
  CommonSelect,
  CommonInput,
  CommonButton,
  PrimaryActionButton,
  CommonFileDropzone,
} from "../../../components/common";
import { useStudentsQuery } from "../students/students.queries";
import {
  useMarksheetsQuery,
  useUploadMarksheetMutation,
  useDeleteMarksheetMutation,
} from "./marksheets.queries";
import { MarksheetItem, UploadMarksheetDTO, formatDateDMY } from "@meraki/shared";

interface StudentGroup {
  student: any;
  standard: string;
  marksheets: MarksheetItem[];
}

const STANDARD_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "9th", label: "Class 9th" },
  { value: "10th", label: "Class 10th" },
  { value: "11th", label: "Class 11th" },
  { value: "12th", label: "Class 12th" },
];

export default function StudentMarksheetPage() {
  const [selectedStandard, setSelectedStandard] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Queries
  const { data: rawStudents = [], isLoading: isLoadingStudents } = useStudentsQuery();
  const { data: marksheets = [], isLoading: isLoadingMarksheets } = useMarksheetsQuery({
    standard: selectedStandard !== "ALL" ? selectedStandard : undefined,
  });

  const uploadMutation = useUploadMarksheetMutation();
  const deleteMutation = useDeleteMarksheetMutation();

  // Modals
  const {
    isOpen: isUploadOpen,
    onOpen: openUpload,
    onClose: closeUpload,
  } = useDisclosure();

  const [activePreview, setActivePreview] = useState<MarksheetItem | null>(null);
  const [selectedStudentForDocs, setSelectedStudentForDocs] = useState<any | null>(null);
  const [deletingMarksheet, setDeletingMarksheet] = useState<MarksheetItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  const handleOpenPreview = (item: MarksheetItem) => {
    setActivePreview(item);
    setZoomLevel(1);
    setRotation(0);
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.5));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleResetView = () => {
    setZoomLevel(1);
    setRotation(0);
  };

  // Upload Form State
  const [formStudentId, setFormStudentId] = useState<string>("");
  const [formStandard, setFormStandard] = useState<string>("10th");
  const [formTitle, setFormTitle] = useState<string>("");
  const [formExamName, setFormExamName] = useState<string>("");
  const [formYear, setFormYear] = useState<string>("2025-2026");
  const [formPercentage, setFormPercentage] = useState<string>("");
  const [formTotalMarks, setFormTotalMarks] = useState<string>("");
  const [formRemarks, setFormRemarks] = useState<string>("");
  const [formFileUrl, setFormFileUrl] = useState<string>("");
  const [formFileType, setFormFileType] = useState<string>("image/jpeg");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Student Options for Selector (Prioritizes students belonging to current active standard tab)
  const studentSelectOptions = useMemo(() => {
    return [...rawStudents]
      .sort((a: any, b: any) => {
        if (selectedStandard !== "ALL") {
          const aMatch = (a.batch || a.className || "").toLowerCase().includes(selectedStandard.toLowerCase());
          const bMatch = (b.batch || b.className || "").toLowerCase().includes(selectedStandard.toLowerCase());
          if (aMatch && !bMatch) return -1;
          if (!aMatch && bMatch) return 1;
        }
        return (a.name || "").localeCompare(b.name || "");
      })
      .map((s: any) => {
        let std = s.className;
        if (!std && s.batch) {
          const m = s.batch.match(/(9th|10th|11th|12th)/i);
          if (m) std = m[1];
        }
        return {
          value: String(s.id),
          label: `${s.name} (Roll #${s.rollNo} • ${s.batch || s.className})`,
          standard: std || "10th",
        };
      });
  }, [rawStudents, selectedStandard]);

  const handleStudentSelectChange = (newStudentId: string) => {
    setFormStudentId(newStudentId);
    const selected = studentSelectOptions.find((s) => s.value === newStudentId);
    if (selected?.standard) {
      setFormStandard(selected.standard);
    }
  };

  // Dynamic Marksheets count per standard
  const standardCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: marksheets.length,
      "9th": 0,
      "10th": 0,
      "11th": 0,
      "12th": 0,
    };
    marksheets.forEach((m) => {
      const std = (m.standard || "").toLowerCase();
      const batch = (m.batch || "").toLowerCase();
      ["9th", "10th", "11th", "12th"].forEach((s) => {
        if (std.includes(s.toLowerCase()) || batch.includes(s.toLowerCase())) {
          counts[s] = (counts[s] || 0) + 1;
        }
      });
    });
    return counts;
  }, [marksheets]);

  // Group marksheets by Student
  const groupedStudents: StudentGroup[] = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return (rawStudents as any[])
      .map((student: any): StudentGroup => {
        let studentStd = student.className;
        if (!studentStd && student.batch) {
          const m = student.batch.match(/(9th|10th|11th|12th)/i);
          if (m) studentStd = m[1];
        }
        studentStd = studentStd || "10th";

        const studentMarksheets = marksheets.filter((m) => m.studentId === student.id);

        return {
          student,
          standard: studentStd,
          marksheets: studentMarksheets,
        };
      })
      .filter(({ student, standard, marksheets: mList }: StudentGroup) => {
        // Standard Filter
        if (selectedStandard !== "ALL") {
          const matchStudentStd = standard.toLowerCase() === selectedStandard.toLowerCase();
          const matchBatch = (student.batch || "").toLowerCase().includes(selectedStandard.toLowerCase());
          const hasStdMarksheet = mList.some((m) => m.standard.toLowerCase().includes(selectedStandard.toLowerCase()));
          if (!matchStudentStd && !matchBatch && !hasStdMarksheet) return false;
        }

        // Search Query Filter
        if (q) {
          const matchName = (student.name || "").toLowerCase().includes(q);
          const matchRoll = (student.rollNo || "").toLowerCase().includes(q);
          const matchPhone = (student.phone || "").toLowerCase().includes(q);
          const matchMarksheet = mList.some(
            (m) =>
              (m.title || "").toLowerCase().includes(q) ||
              (m.examName || "").toLowerCase().includes(q)
          );
          return matchName || matchRoll || matchPhone || matchMarksheet;
        }

        return true;
      })
      .sort((a: StudentGroup, b: StudentGroup) => {
        // Show students with uploaded marksheets first, then alphabetically by name
        if (a.marksheets.length > 0 && b.marksheets.length === 0) return -1;
        if (a.marksheets.length === 0 && b.marksheets.length > 0) return 1;
        return (a.student.name || "").localeCompare(b.student.name || "");
      });
  }, [rawStudents, marksheets, selectedStandard, searchQuery]);

  // Active selected student group live-synced with fresh marksheets query
  const activeStudentGroup = useMemo(() => {
    if (!selectedStudentForDocs) return null;
    return groupedStudents.find((g) => g.student.id === selectedStudentForDocs.student?.id) || null;
  }, [selectedStudentForDocs, groupedStudents]);


  const [selectedDropFile, setSelectedDropFile] = useState<File | null>(null);

  // Smart Client-Side Image Compression using HTML5 Canvas
  const compressImage = (dataUrl: string, maxDimension = 1800, quality = 0.85): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  // Handle Local File Reading into Base64 Data URL with Auto-Compression using CommonFileDropzone
  const handleDropzoneChange = (file: File | null) => {
    setSelectedDropFile(file);
    if (!file) {
      setFormFileUrl("");
      setFormFileType("image/jpeg");
      return;
    }

    const isImage = file.type.startsWith("image/");
    setFormFileType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawResult = event.target?.result as string;
      const finalResult = isImage ? await compressImage(rawResult) : rawResult;
      setFormFileUrl(finalResult);
      if (!formTitle) {
        const defaultTitle = file.name.replace(/\.[^/.]+$/, "");
        setFormTitle(defaultTitle);
      }
      toast.success("Document attached and optimized successfully!");
    };
    reader.readAsDataURL(file);
  };

  const handleOpenUpload = () => {
    const defaultStd = selectedStandard !== "ALL" ? selectedStandard : "10th";
    setFormStandard(defaultStd);

    // Pick first matching student for the active tab
    const matched = studentSelectOptions.find((s) =>
      selectedStandard !== "ALL" ? s.standard?.toLowerCase() === selectedStandard.toLowerCase() : true
    );
    if (matched) {
      setFormStudentId(matched.value);
      if (matched.standard) setFormStandard(matched.standard);
    } else if (studentSelectOptions.length > 0) {
      setFormStudentId(studentSelectOptions[0].value);
    }
    setFormTitle("");
    setFormExamName("");
    setFormPercentage("");
    setFormTotalMarks("");
    setFormRemarks("");
    setFormFileUrl("");
    setSelectedDropFile(null);
    openUpload();
  };

  const handleOpenUploadForStudent = (studentId: number | string, standard?: string) => {
    setFormStudentId(String(studentId));
    if (standard && standard !== "ALL") {
      setFormStandard(standard);
    } else {
      const student = rawStudents.find((s: any) => String(s.id) === String(studentId));
      const detectedStd = student?.className || (student?.batch?.match(/(9th|10th|11th|12th)/i)?.[0]) || "10th";
      setFormStandard(detectedStd);
    }
    setFormTitle("");
    setFormExamName("");
    setFormPercentage("");
    setFormTotalMarks("");
    setFormRemarks("");
    setFormFileUrl("");
    setSelectedDropFile(null);
    openUpload();
  };

  const handleSaveUpload = async () => {
    if (!formStudentId) {
      toast.error("Please select a student");
      return;
    }
    if (!formTitle.trim()) {
      toast.error("Please enter a marksheet title (e.g. 10th Board Marksheet)");
      return;
    }
    if (!formFileUrl) {
      toast.error("Please attach a marksheet photo or document file");
      return;
    }

    const payload: UploadMarksheetDTO = {
      studentId: Number(formStudentId),
      title: formTitle.trim(),
      examName: formExamName.trim() || undefined,
      standard: formStandard,
      academicYear: formYear.trim() || undefined,
      fileUrl: formFileUrl,
      fileType: formFileType,
      percentage: formPercentage.trim() || undefined,
      totalMarks: formTotalMarks.trim() || undefined,
      remarks: formRemarks.trim() || undefined,
    };

    try {
      await uploadMutation.mutateAsync(payload);
      toast.success(`Marksheet '${formTitle}' uploaded successfully!`);
      closeUpload();
    } catch (err: any) {
      toast.error(err.message || "Failed to upload marksheet");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingMarksheet) return;
    try {
      await deleteMutation.mutateAsync(deletingMarksheet.id);
      toast.success(`Marksheet '${deletingMarksheet.title}' deleted successfully!`);
      setDeletingMarksheet(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete marksheet");
    }
  };

  const handleDownload = (e: any, item: MarksheetItem) => {
    if (e && typeof e.stopPropagation === "function") {
      e.stopPropagation();
    }
    const link = document.createElement("a");
    link.href = item.fileUrl;
    link.download = `${item.studentName || "Student"}_${item.title.replace(/\s+/g, "_")}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = (item: MarksheetItem) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${item.title} - ${item.studentName || "Student"}</title>
          <style>
            body { font-family: sans-serif; text-align: center; margin: 20px; }
            img { max-width: 100%; height: auto; border: 1px solid #ccc; }
            h2 { margin-bottom: 4px; color: #042F2E; }
            p { color: #666; font-size: 14px; margin-top: 0; }
          </style>
        </head>
        <body>
          <h2>${item.studentName || "Student"} • ${item.title}</h2>
          <p>Standard: ${item.standard} | Year: ${item.academicYear || "—"} | Percentage: ${item.percentage || "—"}</p>
          <img src="${item.fileUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-4 pb-24 animate-page-enter">
      <SEOHead
        title="Student Marksheets & Official Documents"
        description="Official school and board marksheet repository, document photos, and academic verification."
      />

      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <NewFile className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-meraki-deep-teal dark:text-white font-heading">
              Student Marksheets & Documents
            </h1>
            <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-0.5">
              Official school & board marksheet photos, scans, and verified academic certificates.
            </p>
          </div>
        </div>

        <PrimaryActionButton
          onPress={handleOpenUpload}
          startIcon={<AddNoteBulkIcon width={15} height={15} fill="currentColor" />}
          className="h-9 px-4 text-xs font-heading font-bold self-start sm:self-auto"
        >
          Upload Marksheet
        </PrimaryActionButton>
      </div>

      {/* 2. Top Bar: Modern Class Filter Pills with Counts + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 bg-meraki-surface dark:bg-zinc-900/80 p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
        {/* Modern Pill Chips */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {STANDARD_OPTIONS.map((opt) => {
            const isSelected = selectedStandard === opt.value;
            const count = standardCounts[opt.value] || 0;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedStandard(opt.value)}
                className={`group flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-heading font-bold transition-all duration-200 cursor-pointer border ${
                  isSelected
                    ? "bg-meraki-teal border-meraki-teal text-white shadow-xs"
                    : "bg-slate-100/90 hover:bg-slate-200 dark:bg-zinc-800/90 dark:hover:bg-zinc-700 border-transparent text-meraki-muted dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-zinc-200"
                }`}
              >
                <span>{opt.label === "All" ? "All Documents" : opt.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition-colors ${
                    isSelected
                      ? "bg-white/25 text-white"
                      : "bg-white dark:bg-zinc-900 text-meraki-deep-teal dark:text-zinc-300 border border-slate-200/80 dark:border-zinc-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Search Bar */}
        <div className="w-full lg:w-72 shrink-0">
          <CommonSearchBar
            size="sm"
            placeholder="Search student, roll, or title..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
        </div>
      </div>

      {/* 3. Loading Skeletons */}
      {(isLoadingMarksheets || isLoadingStudents) && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4 shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="w-11 h-11 rounded-2xl" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-48 rounded-md" />
                  <Skeleton className="h-3 w-32 rounded-md" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <Skeleton className="h-32 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Empty State */}
      {!isLoadingMarksheets && !isLoadingStudents && groupedStudents.length === 0 && (
        <div className="p-12 text-center bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs space-y-3">
          <Camera className="w-12 h-12 text-meraki-muted mx-auto opacity-30" />
          <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
            No Students or Marksheets Found
          </h3>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mx-auto">
            {selectedStandard !== "ALL"
              ? `No enrolled students or marksheets found for Class ${selectedStandard}.`
              : "No students or marksheets found matching your filter."}
          </p>
          <PrimaryActionButton onPress={handleOpenUpload} className="h-8 text-xs">
            Upload Marksheet
          </PrimaryActionButton>
        </div>
      )}

      {/* 5. Compact Student Cards Catalog (Attendance Sessions Catalog Style) */}
      {!isLoadingMarksheets && !isLoadingStudents && groupedStudents.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {groupedStudents.map((group) => {
            const hasDocs = group.marksheets.length > 0;

            return (
              <div
                key={group.student.id}
                onClick={() => setSelectedStudentForDocs(group)}
                className="group p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/50 dark:hover:border-teal-500/50 shadow-2xs hover:shadow-xs transition-all duration-150 cursor-pointer active:scale-[0.99] flex flex-col justify-between gap-3"
              >
                {/* Top: Avatar + Student Name + Document Count Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-400 font-extrabold flex items-center justify-center font-heading text-sm shrink-0 shadow-2xs">
                      {(group.student.name || "S").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3
                        className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white font-heading group-hover:text-meraki-teal transition-colors truncate"
                        title={group.student.name}
                      >
                        {group.student.name}
                      </h3>
                      {group.student.rollNo && (
                        <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-mono truncate">
                          Roll #{group.student.rollNo}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 border ${
                      hasDocs
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : "bg-slate-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 border-slate-200 dark:border-zinc-700"
                    }`}
                  >
                    {group.marksheets.length} Doc{group.marksheets.length === 1 ? "" : "s"}
                  </span>
                </div>

                {/* Middle: Class & Batch info */}
                <div className="text-xs font-heading font-semibold text-meraki-deep-teal dark:text-zinc-300 truncate">
                  Class {group.standard} • {group.student.batch || "Batch A"}
                </div>

                {/* Bottom: Action hint with smooth arrow */}
                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-meraki-muted dark:text-zinc-400 font-heading group-hover:text-meraki-teal transition-colors">
                  <span className="text-[11px] font-semibold">View Documents</span>
                  <ChevronRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-zinc-400 group-hover:text-meraki-teal" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Student Documents Dossier Modal (Opened on Card Click) */}
      <Modal
        isOpen={!!activeStudentGroup}
        onOpenChange={(open) => !open && setSelectedStudentForDocs(null)}
        placement="center"
        size="3xl"
        scrollBehavior="inside"
        classNames={{
          wrapper: "p-4 sm:p-6",
          base: "rounded-2xl border border-meraki-border dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-auto my-auto max-h-[85vh]",
          header: "border-b border-meraki-border dark:border-zinc-800 p-4 sm:p-5 pr-14",
          body: "p-4 sm:p-5",
          footer: "border-t border-meraki-border dark:border-zinc-800 p-3 sm:p-4",
          closeButton: "top-4 right-4 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer",
        }}
      >
        <ModalContent>
          {(onClose) => {
            if (!activeStudentGroup) return null;
            const student = activeStudentGroup.student;
            const docs = activeStudentGroup.marksheets;

            return (
              <>
                <ModalHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-16 sm:pr-20">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-400 font-extrabold flex items-center justify-center font-heading text-sm shrink-0">
                      {(student.name || "S").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading truncate">
                          {student.name}
                        </h2>
                        {student.rollNo && (
                          <Chip size="sm" variant="flat" className="font-mono text-[11px] font-bold">
                            Roll #{student.rollNo}
                          </Chip>
                        )}
                        <Chip size="sm" color="primary" variant="flat" className="font-heading text-[11px] font-bold">
                          Class {activeStudentGroup.standard}
                        </Chip>
                      </div>
                      <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-0.5 truncate">
                        {docs.length} Official Document{docs.length === 1 ? "" : "s"} Attached
                        {student.phone ? ` • 📞 ${student.phone}` : ""}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    color="primary"
                    startContent={<AddNoteBulkIcon width={14} height={14} fill="currentColor" />}
                    onPress={() => {
                      handleOpenUploadForStudent(student.id, activeStudentGroup.standard);
                    }}
                    className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold font-heading text-xs rounded-xl h-8 px-3.5 shadow-xs shrink-0 self-start sm:self-auto cursor-pointer mr-2 sm:mr-3"
                  >
                    + Upload Marksheet
                  </Button>
                </ModalHeader>

                <ModalBody className="space-y-4">
                  {docs.length === 0 ? (
                    <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-950/40 space-y-3">
                      <NewFile className="w-10 h-10 text-meraki-muted mx-auto opacity-40" />
                      <h4 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                        No Documents Attached Yet
                      </h4>
                      <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mx-auto">
                        No official school or board marksheets have been uploaded for {student.name}.
                      </p>
                      <Button
                        size="sm"
                        color="primary"
                        startContent={<AddNoteBulkIcon width={14} height={14} />}
                        onPress={() => handleOpenUploadForStudent(student.id, activeStudentGroup.standard)}
                        className="bg-meraki-teal text-white font-bold text-xs rounded-xl h-8 px-4 font-heading"
                      >
                        Upload {student.name}'s Marksheet
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {docs.map((item) => {
                        const isPdf = item.fileType?.includes("pdf") || item.fileUrl?.endsWith(".pdf");

                        return (
                          <Card
                            key={item.id}
                            isPressable
                            shadow="sm"
                            onPress={() => handleOpenPreview(item)}
                            className="p-0 border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-meraki-teal/50 shadow-2xs hover:shadow-xs transition-all duration-150 group overflow-hidden flex flex-col justify-between"
                          >
                            <CardBody className="p-3 pb-0 overflow-hidden space-y-2.5">
                              {/* Thumbnail */}
                              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 flex items-center justify-center group-hover:brightness-95 transition-all">
                                {isPdf ? (
                                  <div className="flex flex-col items-center justify-center text-meraki-teal gap-1.5">
                                    <AddNoteBulkIcon className="w-10 h-10" />
                                    <span className="text-[10px] font-mono font-bold uppercase">PDF Document</span>
                                  </div>
                                ) : (
                                  <img
                                    src={item.fileUrl}
                                    alt={item.title}
                                    className="w-full h-full object-cover object-top"
                                    loading="lazy"
                                  />
                                )}

                                <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
                                  {item.percentage && (
                                    <Chip size="sm" color="success" variant="solid" className="font-mono font-black text-[10px] h-5 shadow-xs">
                                      {item.percentage}
                                    </Chip>
                                  )}
                                  <Chip size="sm" variant="flat" className="bg-black/60 backdrop-blur-xs text-white font-mono font-bold text-[10px] h-5">
                                    {item.standard}
                                  </Chip>
                                </div>

                                <div className="absolute inset-0 bg-meraki-deep-teal/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-heading font-bold text-xs">
                                  <EyeIcon className="w-4 h-4" />
                                  <span>View Certificate</span>
                                </div>
                              </div>

                              {/* Title & Info */}
                              <div className="min-w-0 space-y-0.5">
                                <h4 className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white font-heading truncate group-hover:text-meraki-teal transition-colors">
                                  {item.title}
                                </h4>
                                {item.examName && (
                                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono truncate">
                                    {item.examName}
                                  </p>
                                )}
                                {item.totalMarks && (
                                  <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-mono">
                                    Marks: <strong className="text-zinc-700 dark:text-zinc-200">{item.totalMarks}</strong>
                                  </p>
                                )}
                              </div>
                            </CardBody>

                            <CardFooter className="pt-2 pb-2.5 px-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                              <Chip size="sm" variant="flat" className="h-5 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                                {item.academicYear || "Verified"}
                              </Chip>

                              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <Button
                                  isIconOnly
                                  size="sm"
                                  variant="light"
                                  onPress={(e) => handleDownload(e as any, item)}
                                  title="Download"
                                  className="w-7 h-7 min-w-7 text-zinc-500 hover:text-meraki-teal"
                                >
                                  <ForwardIcon className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  isIconOnly
                                  size="sm"
                                  variant="light"
                                  onPress={() => setDeletingMarksheet(item)}
                                  title="Delete"
                                  className="w-7 h-7 min-w-7 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                >
                                  <DeleteIcon className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </CardFooter>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </ModalBody>

                <ModalFooter className="flex items-center justify-between">
                  <span className="text-xs text-meraki-muted dark:text-zinc-400 font-mono">
                    Showing {docs.length} certificate{docs.length === 1 ? "" : "s"}
                  </span>
                  <Button
                    size="sm"
                    variant="flat"
                    onPress={onClose}
                    className="rounded-xl text-xs font-semibold h-8 px-4"
                  >
                    Close
                  </Button>
                </ModalFooter>
              </>
            );
          }}
        </ModalContent>
      </Modal>

      {/* 6. Upload Marksheet Modal */}
      <Modal
        isOpen={isUploadOpen}
        onOpenChange={(open) => !open && closeUpload()}
        placement="center"
        size="2xl"
        scrollBehavior="inside"
        classNames={{
          wrapper: "p-4 sm:p-6",
          base: "rounded-2xl border border-meraki-border dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-auto my-auto max-h-[85vh]",
          header: "border-b border-meraki-border dark:border-zinc-800 pb-3",
          footer: "border-t border-meraki-border dark:border-zinc-800 p-3",
        }}
      >
        <ModalContent>
          <ModalHeader className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
              <AddNoteBulkIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
                Upload Official Marksheet Photo / Document
              </h2>
              <p className="text-xs text-meraki-muted font-normal">
                Attach student physical marksheet document (JPG, PNG, or PDF).
              </p>
            </div>
          </ModalHeader>

          <ModalBody className="p-4 sm:p-5 gap-3.5">
            {/* Student Selector */}
            <CommonSelect
              label="Select Student"
              value={formStudentId}
              onValueChange={handleStudentSelectChange}
              options={studentSelectOptions}
              helperText="Choose enrolled student who owns this marksheet"
            />

            {/* Title & Standard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CommonInput
                label="Marksheet Title"
                placeholder="e.g. 10th Board Final Marksheet"
                value={formTitle}
                onValueChange={setFormTitle}
                required
              />
              <CommonSelect
                label="Class / Standard"
                value={formStandard}
                onValueChange={setFormStandard}
                options={STANDARD_OPTIONS.filter((s) => s.value !== "ALL")}
              />
            </div>

            {/* Exam Name & Academic Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CommonInput
                label="Exam / Board Name (Optional)"
                placeholder="e.g. GSEB Board Exam / Term 1 Exam"
                value={formExamName}
                onValueChange={setFormExamName}
              />
              <CommonInput
                label="Academic Year"
                placeholder="e.g. 2025-2026"
                value={formYear}
                onValueChange={setFormYear}
              />
            </div>

            {/* Percentage & Total Marks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CommonInput
                label="Percentage / Score (Optional)"
                placeholder="e.g. 91.5%"
                value={formPercentage}
                onValueChange={setFormPercentage}
              />
              <CommonInput
                label="Total Marks (Optional)"
                placeholder="e.g. 458 / 500"
                value={formTotalMarks}
                onValueChange={setFormTotalMarks}
              />
            </div>

            {/* Document Photo / File Attachment using CommonFileDropzone */}
            <CommonFileDropzone
              label="Marksheet Photo or Document File"
              required
              value={selectedDropFile}
              currentFileUrl={formFileUrl}
              onFileChange={handleDropzoneChange}
              helperText="JPG, PNG, WEBP, or PDF up to 25MB"
              maxSize={25 * 1024 * 1024}
              accept={{
                "image/*": [".jpg", ".jpeg", ".png", ".webp"],
                "application/pdf": [".pdf"],
              }}
            />
          </ModalBody>

          <ModalFooter>
            <CommonButton variant="light" size="sm" onPress={closeUpload}>
              Cancel
            </CommonButton>
            <PrimaryActionButton
              onPress={handleSaveUpload}
              isLoading={uploadMutation.isPending}
              startIcon={<CheckIcon width={15} height={15} />}
              className="h-9 px-4 text-xs font-bold"
            >
              Upload & Save Marksheet
            </PrimaryActionButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 7. Full-Screen Studio Document Inspection Lightbox Modal */}
      {activePreview && (
        <Modal
          isOpen={Boolean(activePreview)}
          onOpenChange={(open) => !open && setActivePreview(null)}
          placement="center"
          size="5xl"
          backdrop="blur"
          scrollBehavior="inside"
          classNames={{
            base: "rounded-3xl border border-zinc-800 bg-zinc-950 text-white max-h-[96vh] shadow-2xl overflow-hidden m-2 sm:m-auto",
            header: "border-b border-zinc-800/80 bg-zinc-900/90 backdrop-blur-md px-3.5 py-2.5 sm:px-6 sm:py-3.5",
            footer: "border-t border-zinc-800/80 bg-zinc-900/90 backdrop-blur-md px-3.5 py-2 sm:px-6 sm:py-2.5",
          }}
        >
          <ModalContent>
            {/* Header: Single-row responsive layout (zero wrapping, fits seamlessly) */}
            <ModalHeader className="flex items-center justify-between gap-2 sm:gap-3 text-white">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-teal-500/15 text-teal-400 border border-teal-500/20 flex items-center justify-center shrink-0">
                  <NewFile className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-base font-extrabold font-heading truncate max-w-[140px] xs:max-w-[200px] sm:max-w-md">
                      {activePreview.title}
                    </h2>
                    <Chip
                      size="sm"
                      color="success"
                      variant="flat"
                      startContent={<AddNoteBulkIcon className="w-3 h-3" />}
                      className="font-mono font-bold text-[10px] h-5 hidden xs:inline-flex shrink-0"
                    >
                      Official
                    </Chip>
                  </div>
                  <p className="text-[11px] sm:text-xs text-zinc-400 font-mono truncate mt-0.5">
                    {activePreview.studentName} {activePreview.rollNo ? `(#${activePreview.rollNo})` : ""} • Class {activePreview.standard} {activePreview.examName ? `• ${activePreview.examName}` : ""}
                  </p>
                </div>
              </div>

              {/* Action Buttons: Compact icon-only on mobile, full text on desktop */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="flat"
                  onPress={() => handlePrint(activePreview)}
                  className="bg-zinc-800 text-zinc-200 hover:bg-zinc-700 text-xs font-heading font-bold min-w-8 sm:min-w-0 px-2 sm:px-3 h-8"
                  startContent={<CopyDocumentBulkIcon className="w-3.5 h-3.5" />}
                >
                  <span className="hidden sm:inline">Print</span>
                </Button>
                <Button
                  size="sm"
                  color="primary"
                  onPress={(e) => handleDownload(e as any, activePreview)}
                  className="bg-meraki-teal hover:bg-meraki-teal-hover text-white text-xs font-heading font-bold shadow-xs min-w-8 sm:min-w-0 px-2 sm:px-3 h-8"
                  startContent={<ForwardIcon className="w-3.5 h-3.5" />}
                >
                  <span className="hidden sm:inline">Download</span>
                </Button>
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={() => setActivePreview(null)}
                  className="text-zinc-400 hover:text-white min-w-8 w-8 h-8 rounded-xl"
                  title="Close"
                >
                  <CloseIcon className="w-4 h-4" />
                </Button>
              </div>
            </ModalHeader>

            {/* Document Canvas Body with Interactive Controls */}
            <ModalBody className="p-0 relative flex flex-col items-center justify-center bg-radial from-zinc-900 to-black overflow-hidden min-h-[300px] sm:min-h-[440px] max-h-[72vh]">
              {/* Document Image with Paper Elevation Effect */}
              <div className="w-full h-full flex items-center justify-center p-3 sm:p-6 overflow-auto max-h-[66vh] scrollbar-thin scrollbar-thumb-zinc-700">
                {activePreview.fileType?.includes("pdf") || activePreview.fileUrl?.endsWith(".pdf") ? (
                  <div className="text-center p-8 sm:p-12 space-y-4">
                    <AddNoteBulkIcon className="w-16 h-16 sm:w-20 sm:h-20 text-meraki-teal mx-auto opacity-80" />
                    <div>
                      <h3 className="text-sm sm:text-base font-bold font-heading">PDF Document Marksheet</h3>
                      <p className="text-xs text-zinc-400 mt-1">Official board certificate PDF file.</p>
                    </div>
                    <Button
                      as="a"
                      href={activePreview.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      color="primary"
                      startContent={<ForwardIcon className="w-4 h-4" />}
                      className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold text-xs shadow-md"
                    >
                      Open PDF Document
                    </Button>
                  </div>
                ) : (
                  <div
                    style={{
                      transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                      transition: "transform 0.2s cubic-bezier(0.2, 0, 0, 1)",
                    }}
                    className="origin-center transition-transform duration-200 ease-out flex items-center justify-center"
                  >
                    <img
                      src={activePreview.fileUrl}
                      alt={activePreview.title}
                      className="max-h-[56vh] sm:max-h-[64vh] w-auto max-w-[88vw] sm:max-w-[80vw] rounded-xl object-contain shadow-2xl ring-1 ring-white/10 select-none mx-auto"
                    />
                  </div>
                )}
              </div>

              {/* Floating Controls Toolbar (Anchored at bottom center) */}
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
            </ModalBody>

            {/* Bottom Metadata Studio Bar with HeroUI Chips */}
            <ModalFooter className="flex flex-wrap items-center justify-between gap-2 text-xs bg-zinc-900/90">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <Chip size="sm" variant="flat" className="bg-zinc-800 border border-zinc-700/80 text-zinc-300 font-mono text-[11px]">
                  <span className="text-zinc-500">Student:</span>{" "}
                  <b className="text-white ml-1">{activePreview.studentName || "—"}</b>
                </Chip>
                {activePreview.percentage && (
                  <Chip size="sm" color="success" variant="flat" className="font-mono text-[11px]">
                    <span>Score:</span>{" "}
                    <b className="font-black text-emerald-300 ml-1">{activePreview.percentage}</b>
                  </Chip>
                )}
                {activePreview.totalMarks && (
                  <Chip size="sm" variant="flat" className="bg-zinc-800 border border-zinc-700/80 text-zinc-300 font-mono text-[11px]">
                    <span className="text-zinc-500">Total:</span>{" "}
                    <b className="text-white ml-1">{activePreview.totalMarks}</b>
                  </Chip>
                )}
                <Chip size="sm" variant="flat" className="bg-zinc-800 border border-zinc-700/80 text-zinc-300 font-mono text-[11px]">
                  <span className="text-zinc-500">Year:</span>{" "}
                  <b className="text-white ml-1">{activePreview.academicYear || "—"}</b>
                </Chip>
              </div>

              <Chip size="sm" variant="dot" color="default" className="text-zinc-400 font-mono text-[10px] sm:text-[11px] border-zinc-700">
                Uploaded: {formatDateDMY(activePreview.uploadedAt)}
              </Chip>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
      {/* 7. HeroUI Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingMarksheet}
        onOpenChange={(open) => !open && setDeletingMarksheet(null)}
        placement="center"
        size="sm"
        backdrop="blur"
        classNames={{
          wrapper: "p-4 sm:p-6",
          base: "rounded-2xl border border-meraki-border dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-auto my-auto shadow-xl",
          header: "pb-2",
          footer: "pt-3",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <DeleteIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Delete Marksheet
                  </h3>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal mt-0.5">
                    Permanent record removal
                  </p>
                </div>
              </ModalHeader>
              <ModalBody className="py-3 space-y-2">
                <p className="text-xs sm:text-sm text-meraki-deep-teal dark:text-zinc-200 leading-relaxed">
                  Are you sure you want to delete{" "}
                  <span className="font-bold text-meraki-deep-teal dark:text-white">
                    "{deletingMarksheet?.title}"
                  </span>
                  {deletingMarksheet?.studentName ? (
                    <>
                      {" "}for{" "}
                      <span className="font-bold text-meraki-teal dark:text-teal-400">
                        {deletingMarksheet.studentName}
                      </span>
                    </>
                  ) : null}
                  ?
                </p>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  This action will remove the verified marksheet scan.
                </p>
              </ModalBody>
              <ModalFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 w-full">
                <Button
                  fullWidth
                  variant="flat"
                  onPress={onClose}
                  className="sm:w-auto h-9 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  fullWidth
                  color="danger"
                  isLoading={deleteMutation.isPending}
                  onPress={handleDeleteConfirm}
                  className="sm:w-auto h-9 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white text-xs font-heading shadow-xs cursor-pointer"
                  startContent={!deleteMutation.isPending && <DeleteIcon className="w-3.5 h-3.5" />}
                >
                  Delete Marksheet
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
