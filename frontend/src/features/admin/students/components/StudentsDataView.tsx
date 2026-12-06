import React from "react";
import {
  Avatar,
  Chip,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Skeleton,
} from "@heroui/react";
import {
  Phone,
  School,
  Calendar,
  Award,
  MapPin,
  UserCheck,
  MessageCircle,
  GraduationCap,
} from "lucide-react";
import { EllipsisIcon, EditIcon, DeleteIcon, Plus, User } from "@heroui/shared-icons";
import { StudentItem, formatDateDMY } from "../students.types";

export interface StudentsDataViewProps {
  students: StudentItem[];
  isLoading: boolean;
  viewMode: "card" | "table";
  onEdit: (student: StudentItem) => void;
  onDelete: (student: StudentItem) => void;
  onAddNew: () => void;
  onToggleStatus?: (student: StudentItem) => void;
  onPromote?: (student: StudentItem) => void;
  search: string;
  selectedBatch: string;
}

export const StudentsDataView: React.FC<StudentsDataViewProps> = ({
  students,
  isLoading,
  viewMode,
  onEdit,
  onDelete,
  onAddNew,
  onToggleStatus,
  onPromote,
  search,
  selectedBatch,
}) => {
  // Empty State Display
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center mb-3 shadow-2xs">
        <User fill="currentColor" width={24} height={24} />
      </div>
      <h3 className="font-heading font-black text-base sm:text-lg text-meraki-deep-teal dark:text-white">
        No Students Found
      </h3>
      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-4 leading-relaxed max-w-sm">
        {search || selectedBatch !== "all"
          ? "No student records match your active search and filter combination. Try clearing filters."
          : "No students have been enrolled in the directory yet. Click below to register your first student."}
      </p>
      <Button
        size="sm"
        onPress={onAddNew}
        startContent={<Plus fill="currentColor" width={15} height={15} />}
        className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs h-9 px-4 font-heading shadow-xs cursor-pointer active:scale-95 transition-transform"
      >
        Enroll First Student
      </Button>
    </div>
  );

  // Loading Skeleton
  if (isLoading) {
    if (viewMode === "card") {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={`skel-card-${idx}`}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-4 shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-16 w-full rounded-xl" />
              <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-zinc-800">
                <Skeleton className="h-3 w-full rounded-md" />
                <Skeleton className="h-3 w-2/3 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-2xs">
        <div className="p-4 space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={`skel-tbl-${idx}`} className="flex items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3.5 w-28 rounded-md" />
                  <Skeleton className="h-2.5 w-16 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-lg hidden sm:block" />
              <Skeleton className="h-6 w-16 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty State
  if (students.length === 0) {
    return renderEmptyState();
  }

  // ==========================================================
  // 1. CARDS VIEW: Clean, High-Contrast, Spacious SaaS Cards
  // ==========================================================
  if (viewMode === "card") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {students.map((student) => {
          const isInactive = student.status === "INACTIVE";
          const attendancePct = student.attendancePct ?? 100;
          const isAttendanceGood = attendancePct >= 75;

          return (
            <div
              key={student.id}
              className={`flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border transition-all duration-200 hover:shadow-md ${
                isInactive
                  ? "border-slate-200/70 dark:border-zinc-800/80 opacity-85"
                  : "border-slate-200/90 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 shadow-2xs"
              }`}
            >
              <div className="space-y-3.5 sm:space-y-4">
                {/* 1. IDENTITY HEADER: 44px Avatar, Bold Name, Roll, Class & Actions */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Avatar with Presence Indicator */}
                    <div className="relative shrink-0">
                      <Avatar
                        src={student.photoUrl || undefined}
                        name={student.name ? student.name.charAt(0).toUpperCase() : "S"}
                        size="md"
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-meraki-teal/15 text-meraki-teal dark:bg-meraki-teal/20 font-bold font-heading text-sm sm:text-base border border-meraki-teal/20 shadow-2xs"
                      />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-zinc-900 shadow-2xs ${
                          isInactive ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                        title={isInactive ? "Inactive Student" : "Active Student"}
                      />
                    </div>

                    {/* Name, Roll & Batch */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3
                          className="font-heading font-bold text-base sm:text-lg text-zinc-900 dark:text-white truncate leading-snug"
                          title={student.name}
                        >
                          {student.name}
                        </h3>
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 shrink-0 border border-slate-200/60 dark:border-zinc-700/60">
                          Roll {student.rollNo}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-zinc-600 dark:text-zinc-300 font-medium">
                        <span className="text-meraki-teal dark:text-teal-400 font-heading font-bold">
                          Class {student.className}
                        </span>
                        <span className="text-zinc-300 dark:text-zinc-600">•</span>
                        <span className="truncate font-mono font-medium">{student.batch}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Kebab Menu */}
                  <Dropdown placement="bottom-end">
                    <DropdownTrigger>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        aria-label="Student Actions"
                        className="w-8 h-8 min-w-8 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
                      >
                        <EllipsisIcon width={18} height={18} />
                      </Button>
                    </DropdownTrigger>
                    <DropdownMenu aria-label="Student Actions">
                      <DropdownItem
                        key="edit"
                        startContent={<EditIcon width={14} height={14} className="text-zinc-500" />}
                        onPress={() => onEdit(student)}
                      >
                        Edit Profile & Plan
                      </DropdownItem>
                      <DropdownItem
                        key="promote"
                        className={onPromote ? "" : "hidden"}
                        startContent={<GraduationCap size={14} className="text-meraki-teal dark:text-teal-400" />}
                        onPress={() => onPromote && onPromote(student)}
                      >
                        Promote Standard
                      </DropdownItem>
                      <DropdownItem
                        key="toggle-status"
                        className={onToggleStatus ? "" : "hidden"}
                        startContent={
                          <UserCheck
                            size={14}
                            className={isInactive ? "text-emerald-500" : "text-amber-500"}
                          />
                        }
                        onPress={() => onToggleStatus && onToggleStatus(student)}
                      >
                        {isInactive ? "Mark as Active" : "Mark as Inactive / Left"}
                      </DropdownItem>
                      <DropdownItem
                        key="delete"
                        color="danger"
                        className="text-danger"
                        startContent={<DeleteIcon width={14} height={14} />}
                        onPress={() => onDelete(student)}
                      >
                        Remove Student
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </div>

                {/* 2. KEY METRICS STRIP: Fee Plan & Attendance (High-Contrast, Spacious) */}
                <div className="grid grid-cols-2 gap-3 p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/80">
                  {/* Fee Plan Info */}
                  <div className="space-y-0.5">
                    <span className="text-xs font-heading uppercase tracking-wide text-zinc-500 dark:text-zinc-400 font-semibold block">
                      Fee Plan
                    </span>
                    <span className="text-sm sm:text-base font-mono font-bold text-zinc-900 dark:text-white block">
                      {student.paymentPlan === "2_MONTHS" ? "₹3,600 / 2 Mo" : "₹1,800 / Mo"}
                    </span>
                    <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400 block font-medium">
                      Due: {student.feeDueDay || 5}th of mo.
                    </span>
                  </div>

                  {/* Attendance Info */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-heading uppercase tracking-wide text-zinc-500 dark:text-zinc-400 font-semibold">
                        Attendance
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-mono font-bold ${
                          isAttendanceGood
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {attendancePct}%
                      </span>
                    </div>
                    {/* Clear, bold progress track */}
                    <div className="w-full bg-slate-200 dark:bg-zinc-700 h-2 rounded-full overflow-hidden mt-1.5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isAttendanceGood ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                        style={{ width: `${Math.min(attendancePct, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 block font-medium mt-1">
                      {isAttendanceGood ? "Good Standing" : "Attendance Alert"}
                    </span>
                  </div>
                </div>

                {/* 3. DIRECT ACTIONABLE CONTACT BUTTONS */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${student.phone}`}
                    className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 text-xs font-mono font-bold transition-all border border-slate-200/90 dark:border-zinc-700 shadow-2xs"
                    title={`Call Student (${student.phone})`}
                  >
                    <Phone size={13} className="text-meraki-teal shrink-0" />
                    <span className="truncate">{student.phone}</span>
                  </a>

                  {student.parentPhone ? (
                    <a
                      href={`https://wa.me/91${student.parentPhone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60 text-xs font-mono font-bold transition-all shadow-2xs"
                      title={`Open WhatsApp (${student.parentPhone})`}
                    >
                      <MessageCircle size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{student.parentPhone}</span>
                    </a>
                  ) : (
                    <span className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-50 dark:bg-zinc-800/40 text-zinc-400 text-xs font-mono italic border border-dashed border-slate-200 dark:border-zinc-800">
                      No WhatsApp
                    </span>
                  )}
                </div>

                {/* 4. ACADEMIC & LOCATION DETAILS (Readable 12px text) */}
                {(student.schoolName || student.address || student.dateOfAdmission || student.previousMarks) && (
                  <div className="space-y-1.5 pt-2 text-xs text-zinc-700 dark:text-zinc-300 border-t border-slate-100 dark:border-zinc-800">
                    {student.schoolName && (
                      <div className="flex items-center gap-2 truncate">
                        <School size={13} className="text-meraki-teal shrink-0" />
                        <span className="truncate font-medium">{student.schoolName}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 flex-wrap font-mono text-xs">
                      {student.dateOfAdmission && (
                        <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                          <Calendar size={13} className="text-zinc-400 shrink-0" />
                          <span>Admission: {formatDateDMY(student.dateOfAdmission)}</span>
                        </div>
                      )}
                      {student.previousMarks && (
                        <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-semibold">
                          <Award size={13} className="text-amber-500 shrink-0" />
                          <span>Prev: {student.previousMarks}</span>
                        </div>
                      )}
                    </div>
                    {student.address && (
                      <div className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-400 leading-snug">
                        <MapPin size={13} className="text-zinc-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{student.address}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 5. FOOTER STATUS BAR (READ-ONLY INDICATOR; CHANGE VIA ACTIONS MENU) */}
              <div className="pt-3 mt-3 border-t border-slate-200/80 dark:border-zinc-800 flex items-center justify-between gap-3">
                <span className="text-xs font-heading font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  Student Status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-bold shadow-2xs select-none ${
                    isInactive
                      ? "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80"
                      : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isInactive ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                  />
                  <span>{isInactive ? "Inactive / Left" : "Active Student"}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ==========================================================
  // 2. TABLE VIEW: Polished Desktop Data Table & Mobile List View
  // ==========================================================
  return (
    <div className="space-y-3">
      {/* 2A. Mobile Dense List View (strictly for < 768px screens to avoid awkward column compression) */}
      <div className="space-y-3 block md:hidden">
        {students.map((student) => {
          const isInactive = student.status === "INACTIVE";
          const attendancePct = student.attendancePct ?? 100;
          const isAttendanceGood = attendancePct >= 75;

          return (
            <div
              key={`mob-tbl-${student.id}`}
              className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={student.photoUrl || undefined}
                    name={student.name ? student.name.charAt(0).toUpperCase() : "S"}
                    size="sm"
                    className="w-10 h-10 rounded-xl bg-meraki-teal/15 text-meraki-teal dark:bg-meraki-teal/20 font-bold font-heading text-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-bold text-sm text-zinc-900 dark:text-white block font-heading truncate">
                      {student.name}
                    </span>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 block mt-0.5">
                      Roll {student.rollNo} • Class {student.className} ({student.batch})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-heading font-bold select-none ${
                      isInactive
                        ? "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80"
                        : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isInactive ? "bg-amber-500" : "bg-emerald-500"}`} />
                    <span>{isInactive ? "Inactive" : "Active"}</span>
                  </span>

                  <Dropdown placement="bottom-end">
                    <DropdownTrigger>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        className="w-7 h-7 min-w-7 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
                      >
                        <EllipsisIcon width={16} height={16} />
                      </Button>
                    </DropdownTrigger>
                    <DropdownMenu aria-label="Row Actions">
                      <DropdownItem
                        key="edit"
                        startContent={<EditIcon width={14} height={14} className="text-zinc-500" />}
                        onPress={() => onEdit(student)}
                      >
                        Edit Profile
                      </DropdownItem>
                      <DropdownItem
                        key="toggle"
                        className={onToggleStatus ? "" : "hidden"}
                        startContent={
                          <UserCheck
                            size={14}
                            className={isInactive ? "text-emerald-500" : "text-amber-500"}
                          />
                        }
                        onPress={() => onToggleStatus && onToggleStatus(student)}
                      >
                        {isInactive ? "Mark as Active" : "Mark as Inactive"}
                      </DropdownItem>
                      <DropdownItem
                        key="delete"
                        color="danger"
                        className="text-danger"
                        startContent={<DeleteIcon width={14} height={14} />}
                        onPress={() => onDelete(student)}
                      >
                        Remove Student
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </div>
              </div>

              {/* Dense Details Row */}
              <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800 text-xs font-mono">
                <div className="truncate">
                  <span className="text-zinc-500 dark:text-zinc-400 block text-[11px] font-sans">Fee Plan:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
                    {student.paymentPlan === "2_MONTHS" ? "₹3,600 / 2 Mo" : "₹1,800 / Mo"}
                  </span>
                </div>
                <div className="truncate">
                  <span className="text-zinc-500 dark:text-zinc-400 block text-[11px] font-sans">Attendance:</span>
                  <span className={`font-bold text-xs ${isAttendanceGood ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                    {attendancePct}% ({isAttendanceGood ? "Good" : "Alert"})
                  </span>
                </div>
              </div>

              {/* Mobile Contact Quick Actions */}
              <div className="flex items-center gap-2 pt-1 text-xs font-mono">
                <a
                  href={`tel:${student.phone}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold border border-slate-200/80 dark:border-zinc-700"
                >
                  <Phone size={12} className="text-meraki-teal" />
                  <span className="truncate">{student.phone}</span>
                </a>
                {student.parentPhone && (
                  <a
                    href={`https://wa.me/91${student.parentPhone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold border border-emerald-200 dark:border-emerald-800/60"
                  >
                    <MessageCircle size={13} className="text-emerald-600" />
                    <span className="truncate">WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2B. Desktop Professional Data Table with Confined Horizontal Scroll Container */}
      <div className="hidden md:block rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-left text-xs">
            {/* Header */}
            <thead className="bg-slate-50/90 dark:bg-zinc-800/60 border-b border-slate-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 uppercase font-heading font-bold text-xs tracking-wider select-none">
              <tr>
                <th className="py-3 px-4 min-w-[190px]">Student</th>
                <th className="py-3 px-4 min-w-[130px]">Class & Batch</th>
                <th className="py-3 px-4 min-w-[130px]">Fee Plan</th>
                <th className="py-3 px-4 min-w-[120px]">Attendance</th>
                <th className="py-3 px-4 min-w-[140px]">Student Phone</th>
                <th className="py-3 px-4 min-w-[140px]">Parent WhatsApp</th>
                <th className="py-3 px-4 min-w-[150px]">School</th>
                <th className="py-3 px-4 min-w-[110px]">Status</th>
                <th className="py-3 px-4 min-w-[60px] text-right">Actions</th>
              </tr>
            </thead>

            {/* Body */}
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {students.map((student) => {
                const isInactive = student.status === "INACTIVE";
                const attendancePct = student.attendancePct ?? 100;
                const isAttendanceGood = attendancePct >= 75;

                return (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors group"
                  >
                    {/* Student Identity */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 max-w-[200px]">
                        <Avatar
                          src={student.photoUrl || undefined}
                          name={student.name ? student.name.charAt(0).toUpperCase() : "S"}
                          size="sm"
                          className="w-9 h-9 rounded-xl bg-meraki-teal/15 text-meraki-teal dark:bg-meraki-teal/20 font-bold font-heading text-xs shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span
                            className="font-bold text-sm text-zinc-900 dark:text-white block font-heading truncate"
                            title={student.name}
                          >
                            {student.name}
                          </span>
                          <span className="font-mono text-xs text-zinc-500 block mt-0.5">
                            Roll {student.rollNo}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Class & Batch */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-xs text-meraki-teal dark:text-teal-400 font-heading">
                          Class {student.className}
                        </span>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-300">
                          {student.batch}
                        </span>
                      </div>
                    </td>

                    {/* Fee Plan */}
                    <td className="py-3 px-4">
                      <div>
                        <span className="font-mono font-bold text-xs text-zinc-900 dark:text-zinc-100 block">
                          {student.paymentPlan === "2_MONTHS" ? "₹3,600 (2 Mo)" : "₹1,800 (1 Mo)"}
                        </span>
                        <span className="text-xs font-mono text-zinc-500 block mt-0.5">
                          Due {student.feeDueDay || 5}th
                        </span>
                      </div>
                    </td>

                    {/* Attendance */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                          isAttendanceGood
                            ? "bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-rose-100/80 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}
                      >
                        {attendancePct}%
                      </span>
                    </td>

                    {/* Student Contact */}
                    <td className="py-3 px-4">
                      <a
                        href={`tel:${student.phone}`}
                        className="font-mono text-xs text-zinc-800 dark:text-zinc-200 hover:text-meraki-teal transition-colors flex items-center gap-1.5 font-medium"
                      >
                        <Phone size={13} className="text-zinc-400 shrink-0" />
                        <span>{student.phone}</span>
                      </a>
                    </td>

                    {/* Parent WhatsApp */}
                    <td className="py-3 px-4">
                      {student.parentPhone ? (
                        <a
                          href={`https://wa.me/91${student.parentPhone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1.5 font-medium"
                        >
                          <MessageCircle size={13} className="text-emerald-600 shrink-0" />
                          <span>{student.parentPhone}</span>
                        </a>
                      ) : (
                        <span className="text-zinc-400 text-xs italic">—</span>
                      )}
                    </td>

                    {/* School */}
                    <td className="py-3 px-4">
                      <span
                        className="text-xs text-zinc-700 dark:text-zinc-300 block truncate max-w-[150px] font-medium"
                        title={student.schoolName || undefined}
                      >
                        {student.schoolName || "—"}
                      </span>
                    </td>

                    {/* Status Indicator (Read-Only) */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-heading font-bold select-none ${
                          isInactive
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80"
                            : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isInactive ? "bg-amber-500" : "bg-emerald-500"
                          }`}
                        />
                        <span>{isInactive ? "Inactive" : "Active"}</span>
                      </span>
                    </td>

                    {/* Action Dropdown */}
                    <td className="py-3 px-4 text-right">
                      <Dropdown placement="bottom-end">
                        <DropdownTrigger>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            aria-label="Row Actions"
                            className="w-7 h-7 min-w-7 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
                          >
                            <EllipsisIcon width={16} height={16} />
                          </Button>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Row Actions">
                          <DropdownItem
                            key="edit"
                            startContent={<EditIcon width={14} height={14} className="text-zinc-500" />}
                            onPress={() => onEdit(student)}
                          >
                            Edit Profile
                          </DropdownItem>
                          <DropdownItem
                            key="promote"
                            className={onPromote ? "" : "hidden"}
                            startContent={<GraduationCap size={14} className="text-meraki-teal dark:text-teal-400" />}
                            onPress={() => onPromote && onPromote(student)}
                          >
                            Promote Standard
                          </DropdownItem>
                          <DropdownItem
                            key="toggle"
                            className={onToggleStatus ? "" : "hidden"}
                            startContent={
                              <UserCheck
                                size={14}
                                className={isInactive ? "text-emerald-500" : "text-amber-500"}
                              />
                            }
                            onPress={() => onToggleStatus && onToggleStatus(student)}
                          >
                            {isInactive ? "Mark as Active" : "Mark as Inactive"}
                          </DropdownItem>
                          <DropdownItem
                            key="delete"
                            color="danger"
                            className="text-danger"
                            startContent={<DeleteIcon width={14} height={14} />}
                            onPress={() => onDelete(student)}
                          >
                            Remove Student
                          </DropdownItem>
                        </DropdownMenu>
                      </Dropdown>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentsDataView;
