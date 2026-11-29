import React from "react";
import { Avatar, Chip, Button } from "@heroui/react";
import { Phone, School, Calendar, Users, Plus, Award, MapPin, UserCheck } from "lucide-react";
import { CommonCardView, CommonTableView } from "../../../../components/common";
import { StudentItem, formatDateDMY } from "../students.types";

interface StudentsDataViewProps {
  students: StudentItem[];
  isLoading: boolean;
  viewMode: "card" | "table";
  onEdit: (student: StudentItem) => void;
  onDelete: (student: StudentItem) => void;
  onAddNew: () => void;
  onToggleStatus?: (student: StudentItem) => void;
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
  search,
  selectedBatch,
}) => {
  const emptyContent = (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border dark:border-zinc-800 shadow-2xs">
      <div className="w-14 h-14 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center mb-3">
        <Users size={28} />
      </div>
      <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
        No Students Found
      </h3>
      <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mt-1 mb-4 leading-relaxed">
        {search || selectedBatch !== "all"
          ? "No students match the current filter or search criteria."
          : "No students are enrolled in the system yet. Click below to register your first student profile."}
      </p>
      <Button
        size="sm"
        onPress={onAddNew}
        startContent={<Plus size={15} />}
        className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs h-9 px-4 font-heading shadow-xs"
      >
        Add First Student
      </Button>
    </div>
  );

  if (viewMode === "card") {
    return (
      <CommonCardView
        data={students}
        isLoading={isLoading}
        emptyContent={emptyContent}
        rowKey={(s) => s.id}
        cardConfig={(student) => ({
          title: student.name,
          subtitle: `Roll ${student.rollNo}`,
          avatarText: student.name.charAt(0),
          avatarUrl: student.photoUrl || undefined,
          badge: { label: student.batch },
          stats: {
            left: {
              label: "Fee Plan",
              value: student.paymentPlan === "2_MONTHS" ? "2-Month Plan" : "1-Month Plan",
              subValue: `Due ${student.feeDueDay || 5}th of month`,
            },
            right: {
              label: "Attendance",
              value: `${student.attendancePct}%`,
              isGood: (student.attendancePct ?? 0) >= 75,
              caption: (student.attendancePct ?? 0) >= 75 ? "Good" : "Low",
            },
          },
          details: [
            { label: "Student Mobile", value: student.phone, icon: Phone },
            ...(student.parentPhone ? [{ label: "Parent WhatsApp", value: student.parentPhone, icon: Phone }] : []),
            ...(student.schoolName ? [{ label: "School", value: student.schoolName, icon: School }] : []),
            ...(student.previousMarks ? [{ label: "Prev Marks", value: student.previousMarks, icon: Award }] : []),
            ...(student.dateOfAdmission ? [{ label: "Admission", value: formatDateDMY(student.dateOfAdmission), icon: Calendar }] : []),
            ...(student.address ? [{ label: "Address", value: student.address, icon: MapPin }] : []),
            ...(student.dob ? [{ label: "Date of Birth", value: formatDateDMY(student.dob), icon: Calendar }] : []),
          ],
          footer: {
            left: "",
            right: student.status === "INACTIVE" ? "Inactive / Left" : "Active",
          },
          actions: {
            onEdit: () => onEdit(student),
            onCreateNew: onAddNew,
            onDelete: () => onDelete(student),
            customActions: onToggleStatus
              ? [
                  {
                    key: "toggle-status",
                    label: student.status === "INACTIVE" ? "Mark as Active" : "Mark as Inactive / Left",
                    icon: (
                      <UserCheck
                        size={14}
                        className={student.status === "INACTIVE" ? "text-emerald-500" : "text-amber-500"}
                      />
                    ),
                    onPress: () => onToggleStatus(student),
                  },
                ]
              : undefined,
            editLabel: "Edit Student",
            createLabel: "Enroll New Student",
            deleteLabel: "Delete Student",
          },
        })}
      />
    );
  }

  return (
    <CommonTableView<StudentItem>
      data={students}
      isLoading={isLoading}
      rowKey={(s) => s.id}
      ariaLabel="Students Directory Table"
      emptyContent={emptyContent}
      columns={[
        {
          key: "student",
          label: "Student",
          renderCell: (s:any) => (
            <div className="flex items-center gap-3 py-0.5 max-w-[200px]">
              <Avatar
                src={s.photoUrl || undefined}
                name={s.name.charAt(0)}
                size="sm"
                radius="lg"
                className="bg-meraki-teal/15 text-meraki-teal dark:bg-meraki-teal/20 font-bold text-xs shrink-0"
              />
              <div className="min-w-0 flex-1">
                <span
                  className="font-bold text-xs text-zinc-900 dark:text-white block font-heading truncate"
                  title={s.name}
                >
                  {s.name}
                </span>
                <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 block truncate">
                  Roll {s.rollNo}
                </span>
              </div>
            </div>
          ),
        },
        {
          key: "batch",
          label: "Class & Batch",
          renderCell: (s: any) => (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Chip size="sm" variant="flat" color="default" className="text-xs font-semibold">
                {s.batch}
              </Chip>
              {s.status === "INACTIVE" && (
                <Chip size="sm" variant="flat" color="warning" className="text-[10px] font-bold">
                  Inactive / Left
                </Chip>
              )}
            </div>
          ),
        },
        {
          key: "feePlan",
          label: "Fee Plan & Due Day",
          renderCell: (s:any) => (
            <div>
              <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100 block">
                {s.paymentPlan === "2_MONTHS" ? "2-Month (₹3,600)" : "1-Month (₹1,800)"}
              </span>
              <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 block">
                Due: {s.feeDueDay || 5}th of month
              </span>
            </div>
          ),
        },
        {
          key: "phone",
          label: "Contact Numbers",
          renderCell: (s:any) => (
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200">
                <Phone size={11} className="text-zinc-600 dark:text-zinc-400" />
                <span className="font-mono text-xs font-medium">{s.phone}</span>
              </div>
              {s.parentPhone && (
                <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 block">
                  Parent: {s.parentPhone}
                </span>
              )}
            </div>
          ),
        },
        {
          key: "schoolName",
          label: "School & DOB",
          renderCell: (s:any) => (
            <div>
              <span className="text-xs text-zinc-800 dark:text-zinc-200 block truncate max-w-[180px]">
                {s.schoolName || "—"}
              </span>
              {s.dob && (
                <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 block">
                  DOB: {formatDateDMY(s.dob)}
                </span>
              )}
            </div>
          ),
        },
        {
          key: "attendancePct",
          label: "Attendance",
          renderCell: (s:any) => (
            <Chip
              size="sm"
              variant="flat"
              color={(s.attendancePct ?? 0) >= 75 ? "success" : "danger"}
              className="font-mono font-bold text-xs"
            >
              {s.attendancePct}%
            </Chip>
          ),
        },
      ]}
      rowActions={(s) => ({
        onEdit: () => onEdit(s),
        onCreateNew: onAddNew,
        onDelete: () => onDelete(s),
        customActions: onToggleStatus
          ? [
              {
                key: "toggle-status",
                label: s.status === "INACTIVE" ? "Mark as Active" : "Mark as Inactive / Left",
                icon: (
                  <UserCheck
                    size={14}
                    className={s.status === "INACTIVE" ? "text-emerald-500" : "text-amber-500"}
                  />
                ),
                onPress: () => onToggleStatus(s),
              },
            ]
          : undefined,
        editLabel: "Edit Student",
        createLabel: "Enroll New Student",
        deleteLabel: "Delete Student",
      })}
    />
  );
};
