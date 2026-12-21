import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Avatar,
  Chip,
  Tooltip,
} from "@heroui/react";
import {
  TagUser,
  EditIcon,
  WarningIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import { studentsApi } from "../students.api";
import { studentFormSchema } from "../students.schema";
import {
  CommonInput,
  CommonSelect,
  CommonDatePicker,
  CommonTextarea,
  CommonFileDropzone,
} from "../../../../components/common";
import { StudentItem, StudentFormErrors } from "../students.types";

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId?: string | number | null;
  initialData?: StudentItem | null;
  existingStudents: StudentItem[];
  onSuccess: (student: StudentItem, isEdit: boolean) => void;
}

const defaultFormState = {
  // Tab 1: Personal Details
  name: "",
  phone: "",
  email: "",
  dob: "",
  address: "",
  pincode: "",
  photoUrl: "",
  dateOfAdmission: "",
  // Tab 2: Academic Baseline
  className: "10th",
  schoolName: "",
  previousMarks: "",
  parentPhone: "",
  // Tab 3: Batch & Fee Allocation
  batch: "Batch A",
  rollNo: "",
  paymentPlan: "1_MONTH" as "1_MONTH" | "2_MONTHS",
  totalCourseFee: "10800",
  feeDueDay: 5,
  status: "ACTIVE" as "ACTIVE" | "INACTIVE",
};

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  studentId,
  initialData,
  existingStudents,
  onSuccess,
}) => {
  const isEdit = Boolean(studentId || initialData);
  const [activeTab, setActiveTab] = useState<string>("personal");
  const [formData, setFormData] = useState(defaultFormState);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Initialize Form Data
  useEffect(() => {
    if (isEdit && initialData) {
      const batchStr = initialData.batch || "Batch A";
      const classMatch =
        initialData.className ||
        (batchStr.includes("10th")
          ? "10th"
          : batchStr.includes("12th")
            ? "12th"
            : batchStr.includes("9th")
              ? "9th"
              : "11th");

      const batchCycle = batchStr.includes("Batch B") ? "Batch B" : "Batch A";

      setFormData({
        name: initialData.name || "",
        phone: initialData.phone === "N/A" ? "" : initialData.phone,
        email: initialData.email || "",
        dob: initialData.dob || "",
        address: initialData.address || "",
        pincode: initialData.pincode || "",
        photoUrl: initialData.photoUrl || "",
        dateOfAdmission: initialData.dateOfAdmission || "",
        className: classMatch,
        schoolName: initialData.schoolName || "",
        previousMarks: initialData.previousMarks || "",
        parentPhone: initialData.parentPhone || "",
        batch: batchCycle,
        rollNo: initialData.rollNo || "",
        paymentPlan: initialData.paymentPlan || "1_MONTH",
        totalCourseFee: String(initialData.totalCourseFee || "10800"),
        feeDueDay: initialData.feeDueDay || 5,
        status: (initialData.status as "ACTIVE" | "INACTIVE") || "ACTIVE",
      });
      setErrors({});
      setIsDirty(false);
      setPhotoFile(null);
      setActiveTab("personal");
    } else if (!isEdit) {
      setFormData({
        ...defaultFormState,
        dateOfAdmission: new Date().toISOString().split("T")[0],
      });
      setErrors({});
      setIsDirty(false);
      setPhotoFile(null);
      setActiveTab("personal");
    }
  }, [isEdit, initialData, isOpen]);

  const handleChange = (field: keyof typeof defaultFormState, value: any) => {
    const cleanValue =
      value && typeof value === "object" && "target" in value
        ? value.target.value
        : value;
    setFormData((prev) => ({ ...prev, [field]: cleanValue }));
    setIsDirty(true);
    if (errors[field as keyof StudentFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Handle Photo Dropzone (Supports Drag-and-drop & Click to browse)
  const handlePhotoDropzoneChange = (file: File | null) => {
    setPhotoFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleChange("photoUrl", reader.result as string);
        toast.success("Student photo loaded");
      };
      reader.readAsDataURL(file);
    } else {
      handleChange("photoUrl", "");
    }
  };

  // Safe Close Handler with Unsaved Alert
  const handleSafeClose = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  };

  const confirmDiscard = () => {
    setShowDiscardConfirm(false);
    setIsDirty(false);
    onClose();
  };

  // Validation
  const validateTab = (tab: string): boolean => {
    const newErrors: StudentFormErrors = {};

    if (tab === "personal" || tab === "all") {
      if (!formData.name.trim() || formData.name.trim().length < 3) {
        newErrors.name = "Full name must be at least 3 characters";
      }
      if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
        newErrors.phone = "Must be a valid 10-digit Indian mobile number";
      }
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    if (tab === "academic" || tab === "all") {
      if (formData.parentPhone && !/^[6-9]\d{9}$/.test(formData.parentPhone.trim())) {
        newErrors.parentPhone = "Parent phone must be a valid 10-digit mobile number";
      }
    }

    if (tab === "batch-fee" || tab === "all") {
      const trimmedRoll = formData.rollNo.trim();
      if (!trimmedRoll) {
        newErrors.rollNo = "Roll number is required";
      } else {
        const currentTargetBatch = `${formData.className} (${formData.batch})`;
        const isDuplicate = existingStudents.some(
          (s) =>
            String(s.rollNo).trim().toLowerCase() === trimmedRoll.toLowerCase() &&
            (s.status || "ACTIVE") === "ACTIVE" &&
            (formData.status || "ACTIVE") === "ACTIVE" &&
            (s.batch?.toLowerCase() === currentTargetBatch.toLowerCase() ||
              (s.className?.toLowerCase() === formData.className.toLowerCase() &&
                s.batch?.toLowerCase().includes(formData.batch.toLowerCase()))) &&
            s.id !== (studentId || initialData?.id)
        );
        if (isDuplicate) {
          newErrors.rollNo = `Roll ${trimmedRoll} is already assigned to an active student in ${formData.className} (${formData.batch})`;
        }
      }
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }
    return true;
  };

  const handleNextTab = () => {
    if (activeTab === "personal") {
      if (validateTab("personal")) setActiveTab("academic");
    } else if (activeTab === "academic") {
      if (validateTab("academic")) setActiveTab("batch-fee");
    }
  };

  const handleSubmit = async () => {
    if (!validateTab("all")) return;

    setIsSubmitting(true);
    try {
      const formattedBatch = `${formData.className} (${formData.batch})`;

      if (isEdit) {
        const targetId = studentId || initialData?.id;
        if (!targetId) throw new Error("Missing student ID for update");

        await studentsApi.update(Number(targetId), {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email?.trim() || undefined,
          rollNo: formData.rollNo.trim(),
          batch: formattedBatch,
          parentPhone: formData.parentPhone?.trim() || undefined,
          schoolName: formData.schoolName?.trim() || undefined,
          dob: formData.dob || undefined,
          address: formData.address?.trim() || undefined,
          pincode: formData.pincode?.trim() || undefined,
          photoUrl: formData.photoUrl || undefined,
          previousMarks: formData.previousMarks?.trim() || undefined,
          dateOfAdmission: formData.dateOfAdmission || undefined,
          paymentPlan: formData.paymentPlan,
          feeDueDay: formData.feeDueDay,
          status: formData.status,
        });

        toast.success(`Updated student ${formData.name} successfully!`);

        const updatedItem: StudentItem = {
          ...(initialData as StudentItem),
          id: targetId,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email?.trim() || "",
          rollNo: formData.rollNo.trim(),
          batch: formattedBatch,
          className: formData.className,
          parentPhone: formData.parentPhone?.trim() || "",
          schoolName: formData.schoolName?.trim() || "",
          dob: formData.dob || "",
          address: formData.address?.trim() || "",
          pincode: formData.pincode?.trim() || "",
          photoUrl: formData.photoUrl || "",
          previousMarks: formData.previousMarks?.trim() || "",
          dateOfAdmission: formData.dateOfAdmission || "",
          paymentPlan: formData.paymentPlan,
          feeDueDay: formData.feeDueDay,
          status: formData.status,
        };

        setIsDirty(false);
        onSuccess(updatedItem, true);
      } else {
        await studentsApi.create({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email?.trim() || undefined,
          rollNo: formData.rollNo.trim(),
          batch: formattedBatch,
          parentPhone: formData.parentPhone?.trim() || undefined,
          schoolName: formData.schoolName?.trim() || undefined,
          dob: formData.dob || undefined,
          address: formData.address?.trim() || undefined,
          pincode: formData.pincode?.trim() || undefined,
          photoUrl: formData.photoUrl || undefined,
          previousMarks: formData.previousMarks?.trim() || undefined,
          dateOfAdmission: formData.dateOfAdmission || undefined,
          paymentPlan: formData.paymentPlan,
          totalCourseFee: formData.totalCourseFee,
          feeDueDay: formData.feeDueDay,
          status: formData.status,
        });

        toast.success(`Enrolled student ${formData.name} successfully!`);

        const createdItem: StudentItem = {
          id: Date.now(),
          name: formData.name.trim(),
          rollNo: formData.rollNo.trim(),
          phone: formData.phone.trim(),
          email: formData.email?.trim() || "",
          batch: formattedBatch,
          className: formData.className,
          parentPhone: formData.parentPhone?.trim() || "",
          schoolName: formData.schoolName?.trim() || "",
          dob: formData.dob || "",
          address: formData.address?.trim() || "",
          pincode: formData.pincode?.trim() || "",
          photoUrl: formData.photoUrl || "",
          previousMarks: formData.previousMarks?.trim() || "",
          dateOfAdmission: formData.dateOfAdmission || "",
          paymentPlan: formData.paymentPlan,
          totalCourseFee: formData.totalCourseFee,
          feeDueDay: formData.feeDueDay,
          attendancePct: 100,
          feeStatus: "PAID",
          status: formData.status,
        };

        setIsDirty(false);
        onSuccess(createdItem, false);
      }

      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : isEdit
            ? "Failed to update student"
            : "Failed to enroll student";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onOpenChange={(open) => !open && handleSafeClose()}
        placement="center"
        size="2xl"
        isDismissable={false}
        scrollBehavior="inside"
        classNames={{
          wrapper: "p-2 sm:p-4 md:p-6 overflow-hidden flex items-center justify-center",
          backdrop: "bg-slate-900/60 backdrop-blur-xs",
          base: "border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl h-[calc(100dvh-1rem)] sm:h-auto max-h-[calc(100dvh-1rem)] sm:max-h-[88dvh] overflow-hidden flex flex-col mx-auto my-auto w-full max-w-2xl min-h-0",
          header: "border-b border-slate-100 dark:border-zinc-800 py-3 sm:py-3.5 px-4 sm:px-6 shrink-0 z-20 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs",
          body: "p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-4 touch-auto",
          footer: "border-t border-slate-100 dark:border-zinc-800 py-3 sm:py-3.5 px-4 sm:px-6 shrink-0 bg-slate-50/90 dark:bg-zinc-900/90 backdrop-blur-xs pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3.5 z-20",
          closeButton: "top-3 sm:top-3.5 right-3 sm:right-3.5 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 hover:text-slate-950 dark:text-zinc-100 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer z-50 border border-slate-300 dark:border-zinc-700 shadow-2xs active:scale-95",
        }}
      >
        <ModalContent>
          {() => (
            <>
              {/* Modal Header */}
              <ModalHeader className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/50 dark:text-teal-400 flex items-center justify-center shrink-0">
                    {isEdit ? <EditIcon className="w-4 h-4 sm:w-5 sm:h-5" /> : <TagUser className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-lg font-bold text-zinc-900 dark:text-white font-heading truncate">
                      {isEdit ? `Edit Student: ${formData.name || "Student Profile"}` : "Enroll New Student"}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-normal truncate mt-0.5">
                      {isEdit
                        ? "Update student records and batch assignment."
                        : "Register new student with academic and fee plan."}
                    </p>
                  </div>
                </div>
              </ModalHeader>

              {/* Premium SaaS Registration Stepper (Mobile-First with Continuous Connecting Track) */}
              <div className="shrink-0 relative px-3 sm:px-8 pt-3.5 pb-3 border-b border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 select-none z-10">
                {/* Background Connecting Rail & Active Progress Line */}
                <div className="absolute top-[32px] sm:top-[34px] left-[16.66%] right-[16.66%] h-0.5 bg-slate-200/90 dark:bg-zinc-800 -translate-y-1/2 z-0">
                  <div
                    className="h-full bg-gradient-to-r from-meraki-teal to-teal-500 transition-all duration-500 ease-out rounded-full"
                    style={{
                      width:
                        activeTab === "personal"
                          ? "0%"
                          : activeTab === "academic"
                            ? "50%"
                            : "100%",
                    }}
                  />
                </div>

                {/* 3 Step Nodes */}
                <div className="relative z-10 grid grid-cols-3">
                  {/* Step 1: Personal Details */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("personal")}
                    className="group flex flex-col items-center text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-meraki-teal rounded-xl py-1 px-1 transition-all"
                    aria-current={activeTab === "personal" ? "step" : undefined}
                  >
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs transition-all duration-300 ring-4 ${activeTab === "personal"
                        ? "bg-meraki-teal text-white ring-meraki-teal/15 dark:ring-teal-400/20 shadow-sm shadow-meraki-teal/30 scale-105"
                        : activeTab === "academic" || activeTab === "batch-fee"
                          ? "bg-emerald-500 text-white ring-emerald-500/15 dark:ring-emerald-400/20 shadow-xs hover:scale-105"
                          : "bg-white dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 ring-slate-100 dark:ring-zinc-800 border border-slate-200 dark:border-zinc-700"
                        }`}
                    >
                      {activeTab === "academic" || activeTab === "batch-fee" ? (
                        <CheckIcon className="w-3.5 h-3.5 stroke-[2.5]" />
                      ) : (
                        <span>1</span>
                      )}
                    </div>
                    <div className="mt-1.5 sm:mt-2 min-w-0 max-w-full">
                      <p
                        className={`text-[11px] sm:text-xs font-heading font-bold tracking-tight truncate transition-colors ${activeTab === "personal"
                          ? "text-meraki-teal dark:text-teal-400"
                          : activeTab === "academic" || activeTab === "batch-fee"
                            ? "text-zinc-800 dark:text-zinc-200"
                            : "text-zinc-400 dark:text-zinc-500"
                          }`}
                      >
                        Personal
                      </p>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 hidden sm:block truncate font-normal">
                        Student info
                      </p>
                    </div>
                  </button>

                  {/* Step 2: Academic Info */}
                  <button
                    type="button"
                    onClick={() => {
                      if (validateTab("personal")) setActiveTab("academic");
                    }}
                    className="group flex flex-col items-center text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-meraki-teal rounded-xl py-1 px-1 transition-all"
                    aria-current={activeTab === "academic" ? "step" : undefined}
                  >
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs transition-all duration-300 ring-4 ${activeTab === "academic"
                        ? "bg-meraki-teal text-white ring-meraki-teal/15 dark:ring-teal-400/20 shadow-sm shadow-meraki-teal/30 scale-105"
                        : activeTab === "batch-fee"
                          ? "bg-emerald-500 text-white ring-emerald-500/15 dark:ring-emerald-400/20 shadow-xs hover:scale-105"
                          : "bg-white dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 ring-slate-100 dark:ring-zinc-800 border border-slate-200 dark:border-zinc-700"
                        }`}
                    >
                      {activeTab === "batch-fee" ? (
                        <CheckIcon className="w-3.5 h-3.5 stroke-[2.5]" />
                      ) : (
                        <span>2</span>
                      )}
                    </div>
                    <div className="mt-1.5 sm:mt-2 min-w-0 max-w-full">
                      <p
                        className={`text-[11px] sm:text-xs font-heading font-bold tracking-tight truncate transition-colors ${activeTab === "academic"
                          ? "text-meraki-teal dark:text-teal-400"
                          : activeTab === "batch-fee"
                            ? "text-zinc-800 dark:text-zinc-200"
                            : "text-zinc-400 dark:text-zinc-500"
                          }`}
                      >
                        Academic
                      </p>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 hidden sm:block truncate font-normal">
                        Grade & school
                      </p>
                    </div>
                  </button>

                  {/* Step 3: Fee & Batch */}
                  <button
                    type="button"
                    onClick={() => {
                      if (validateTab("personal") && validateTab("academic")) setActiveTab("batch-fee");
                    }}
                    className="group flex flex-col items-center text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-meraki-teal rounded-xl py-1 px-1 transition-all"
                    aria-current={activeTab === "batch-fee" ? "step" : undefined}
                  >
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs transition-all duration-300 ring-4 ${activeTab === "batch-fee"
                        ? "bg-meraki-teal text-white ring-meraki-teal/15 dark:ring-teal-400/20 shadow-sm shadow-meraki-teal/30 scale-105"
                        : "bg-white dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 ring-slate-100 dark:ring-zinc-800 border border-slate-200 dark:border-zinc-700"
                        }`}
                    >
                      <span>3</span>
                    </div>
                    <div className="mt-1.5 sm:mt-2 min-w-0 max-w-full">
                      <p
                        className={`text-[11px] sm:text-xs font-heading font-bold tracking-tight truncate transition-colors ${activeTab === "batch-fee"
                          ? "text-meraki-teal dark:text-teal-400"
                          : "text-zinc-400 dark:text-zinc-500"
                          }`}
                      >
                        Fee & Batch
                      </p>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 hidden sm:block truncate font-normal">
                        Plan & schedule
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Modal Body: Active Tab Content */}
              <ModalBody
                className="p-4 sm:p-6 space-y-4 overscroll-contain flex-1 min-h-0 overflow-y-auto"
                style={{
                  scrollPaddingBottom: "5rem",
                  scrollPaddingTop: "1rem",
                }}
              >
                {/* ==================================================== */}
                {/* TAB 1: PERSONAL DETAILS                              */}
                {/* ==================================================== */}
                {activeTab === "personal" && (
                  <div className="space-y-4 animate-fadeIn">
                    {/* Compact Passport Photo Upload */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-200/80 dark:border-zinc-800">
                      <Avatar
                        src={formData.photoUrl || undefined}
                        name={formData.name || "S"}
                        className="w-16 h-16 sm:w-20 sm:h-20 text-xl font-bold bg-meraki-teal/15 text-meraki-teal dark:bg-meraki-teal/20 shrink-0 border border-meraki-teal/20 shadow-xs"
                      />
                      <div className="flex-1 w-full min-w-0">
                        <CommonFileDropzone
                          label="Student Passport Photo"
                          helperText="JPG, PNG, WEBP (Max 5MB)"
                          accept={{
                            "image/*": [".jpg", ".jpeg", ".png", ".webp"],
                          }}
                          maxSize={5 * 1024 * 1024}
                          value={photoFile}
                          currentFileUrl={formData.photoUrl || null}
                          onFileChange={handlePhotoDropzoneChange}
                        />
                      </div>
                    </div>

                    {/* Name & Primary Mobile */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonInput
                        label="Student Full Name"
                        name="studentFullName"
                        autoComplete="name"
                        placeholder="e.g. Rahul Sharma"
                        required
                        autoFocus
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        error={errors.name}
                      />

                      <CommonInput
                        label="Student Mobile Number"
                        name="studentMobileNumber"
                        autoComplete="tel"
                        placeholder="10-digit mobile number"
                        required
                        type="tel"
                        maxLength={10}
                        value={formData.phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                          handleChange("phone", val);
                        }}
                        error={errors.phone}
                        helperText="Used as Login ID for student portal"
                      />
                    </div>

                    {/* Email & Date of Birth */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonInput
                        label="Email Address (Optional)"
                        name="studentEmailAddress"
                        autoComplete="email"
                        placeholder="student@example.com"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        error={errors.email}
                      />

                      <CommonDatePicker
                        label="Date of Birth"
                        value={formData.dob}
                        onChange={(d) => handleChange("dob", d)}
                        max={new Date().toISOString().split("T")[0]}
                      />
                    </div>

                    {/* Residential Address */}
                    <CommonTextarea
                      label="Residential Address"
                      placeholder="House/Flat No, Society/Colony, Area landmark"
                      rows={2}
                      maxLength={200}
                      value={formData.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      helperText={`${formData.address.length}/200 characters`}
                    />

                    {/* Date of Admission & Pincode */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonDatePicker
                        label="Date of Admission (DOA)"
                        value={formData.dateOfAdmission}
                        onChange={(d) => handleChange("dateOfAdmission", d)}
                      />

                      <CommonInput
                        label="Area Pincode (Optional)"
                        name="studentAreaPincode"
                        autoComplete="postal-code"
                        placeholder="e.g. 380015"
                        maxLength={6}
                        value={formData.pincode}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                          handleChange("pincode", val);
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* ==================================================== */}
                {/* TAB 2: ACADEMIC DETAILS                              */}
                {/* ==================================================== */}
                {activeTab === "academic" && (
                  <div className="space-y-4 animate-fadeIn">
                    {/* Class & School Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonSelect
                        label="Enrolling Class / Grade"
                        required
                        value={formData.className}
                        onValueChange={(val) => handleChange("className", val)}
                        options={[
                          { value: "9th", label: "Class 9th (Foundation)" },
                          { value: "10th", label: "Class 10th (Board Year)" },
                          { value: "11th", label: "Class 11th (Senior Secondary)" },
                          { value: "12th", label: "Class 12th (Board & Entrance)" },
                        ]}
                      />

                      <CommonInput
                        label="Current School Name"
                        name="studentCurrentSchool"
                        autoComplete="off"
                        placeholder="e.g. St. Xavier's High School"
                        value={formData.schoolName}
                        onChange={(e) => handleChange("schoolName", e.target.value)}
                      />
                    </div>

                    {/* Parent Phone & Previous Marks */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonInput
                        label="Parent / Guardian WhatsApp Number"
                        name="studentParentWhatsApp"
                        autoComplete="tel"
                        placeholder="10-digit WhatsApp number"
                        type="tel"
                        maxLength={10}
                        value={formData.parentPhone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                          handleChange("parentPhone", val);
                        }}
                        error={errors.parentPhone}
                        helperText="Used for daily attendance & marks notices"
                      />

                      <CommonInput
                        label="Previous Standard Percentage / Grade"
                        name="studentPreviousMarks"
                        autoComplete="off"
                        placeholder="e.g. 88.5% or A1"
                        value={formData.previousMarks}
                        onChange={(e) => handleChange("previousMarks", e.target.value)}
                        helperText="Previous year academic baseline"
                      />
                    </div>
                  </div>
                )}

                {/* ==================================================== */}
                {/* TAB 3: BATCH & FEE ALLOCATION                        */}
                {/* ==================================================== */}
                {activeTab === "batch-fee" && (
                  <div className="space-y-4 animate-fadeIn">
                    {/* Batch Cycle & Roll No */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonSelect
                        label="Batch Slot Cycle"
                        required
                        value={formData.batch}
                        onValueChange={(val) => handleChange("batch", val)}
                        options={[
                          { value: "Batch A", label: "Batch A — Slot 1 (MWF 3:30–5:30 PM)" },
                          { value: "Batch B", label: "Batch B — Slot 2 (TTS 5:30–7:30 PM)" },
                        ]}
                      />

                      <CommonInput
                        label="Institute Roll Number"
                        name="studentInstituteRoll"
                        autoComplete="off"
                        placeholder="e.g. 101, 202, 901"
                        required
                        value={formData.rollNo}
                        onChange={(e) => handleChange("rollNo", e.target.value)}
                        error={errors.rollNo}
                        helperText="Unique roll ID within class batch"
                      />
                    </div>

                    {/* Payment Plan & Fee Due Day */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonSelect
                        label="Fee Installment Plan"
                        required
                        value={formData.paymentPlan}
                        onValueChange={(val) => handleChange("paymentPlan", val as any)}
                        options={[
                          { value: "1_MONTH", label: "Monthly Plan (₹1,800 / Month)" },
                          { value: "2_MONTHS", label: "Bi-Monthly Plan (₹3,600 / 2 Months)" },
                        ]}
                      />

                      <CommonSelect
                        label={
                          formData.paymentPlan === "1_MONTH"
                            ? "Fee Due Day (Every Month)"
                            : "Fee Due Day (Every 2 Months)"
                        }
                        required
                        value={String(formData.feeDueDay)}
                        onValueChange={(val) => handleChange("feeDueDay", Number(val))}
                        options={
                          formData.paymentPlan === "1_MONTH"
                            ? [
                              { value: "5", label: "5th of every month (Standard)" },
                              { value: "10", label: "10th of every month" },
                              { value: "15", label: "15th of every month" },
                              { value: "20", label: "20th of every month" },
                            ]
                            : [
                              { value: "5", label: "5th of every 2 months (Standard)" },
                              { value: "10", label: "10th of every 2 months" },
                              { value: "15", label: "15th of every 2 months" },
                              { value: "20", label: "20th of every 2 months" },
                            ]
                        }
                      />
                    </div>

                    {/* Total Course Fee & Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <CommonInput
                        label="Total 6-Month Course Fee (₹)"
                        name="studentTotalCourseFee"
                        autoComplete="off"
                        placeholder="10800"
                        value={formData.totalCourseFee}
                        onChange={(e) => handleChange("totalCourseFee", e.target.value)}
                        startContent={<span className="text-xs font-mono font-bold text-zinc-400">₹</span>}
                        helperText="Total semester fee allocation"
                      />

                      <CommonSelect
                        label="Enrollment Status"
                        required
                        value={formData.status}
                        onValueChange={(val) => handleChange("status", val as any)}
                        options={[
                          { value: "ACTIVE", label: "Active Student" },
                          { value: "INACTIVE", label: "Inactive / Left" },
                        ]}
                      />
                    </div>
                  </div>
                )}
              </ModalBody>

              {/* Modal Footer: Step Navigation & Submit */}
              <ModalFooter className="flex items-center justify-between gap-2 border-t border-slate-200/70 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  {activeTab !== "personal" && (
                    <Tooltip content="Back" placement="top">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="flat"
                        aria-label="Back"
                        className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-meraki-deep-teal dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs touch-manipulation cursor-pointer transition-colors"
                        onPress={() => {
                          if (activeTab === "batch-fee") setActiveTab("academic");
                          else if (activeTab === "academic") setActiveTab("personal");
                        }}
                      >
                        <ArrowLeftIcon className="w-4 h-4" />
                      </Button>
                    </Tooltip>
                  )}
                  <span className="text-[11px] font-mono font-medium text-zinc-400 dark:text-zinc-500 hidden sm:inline-block">
                    {activeTab === "personal" ? "Step 1 of 3" : activeTab === "academic" ? "Step 2 of 3" : "Step 3 of 3"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Tooltip content="Cancel" placement="top">
                    <Button
                      isIconOnly
                      size="sm"
                      variant="flat"
                      aria-label="Cancel"
                      className="w-9 h-9 rounded-xl bg-white hover:bg-rose-50 hover:text-rose-600 text-zinc-600 dark:bg-zinc-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 dark:text-zinc-300 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs touch-manipulation cursor-pointer transition-colors"
                      onPress={handleSafeClose}
                    >
                      <CloseIcon className="w-4 h-4" />
                    </Button>
                  </Tooltip>

                  {activeTab !== "batch-fee" ? (
                    <Button
                      size="sm"
                      color="primary"
                      endContent={<ArrowRightIcon className="w-3.5 h-3.5" />}
                      className="text-xs font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white rounded-xl shadow-xs h-9 px-4 touch-manipulation cursor-pointer font-heading"
                      onPress={handleNextTab}
                    >
                      {activeTab === "personal" ? "Next: Academic Info" : "Next: Fee & Batch"}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      color="primary"
                      isLoading={isSubmitting}
                      startContent={!isSubmitting && <CheckIcon className="w-4 h-4" />}
                      className="text-xs font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white rounded-xl shadow-xs h-9 px-5 touch-manipulation cursor-pointer font-heading"
                      onPress={handleSubmit}
                    >
                      {isEdit ? "Update Student" : "Complete Admission"}
                    </Button>
                  )}
                </div>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Discard Changes Guard Confirmation Alert */}
      {showDiscardConfirm && (
        <Modal
          isOpen={showDiscardConfirm}
          onOpenChange={(open) => !open && setShowDiscardConfirm(false)}
          size="sm"
          placement="center"
          classNames={{
            wrapper: "p-4 sm:p-6",
            base: "border border-amber-200 dark:border-amber-900 bg-white dark:bg-zinc-900 rounded-2xl p-2 mx-auto my-auto",
          }}
        >
          <ModalContent>
            {() => (
              <>
                <ModalHeader className="flex items-center gap-2 text-amber-600">
                  <WarningIcon className="w-5 h-5 shrink-0" />
                  <span className="font-bold text-sm font-heading">Discard Unsaved Changes?</span>
                </ModalHeader>
                <ModalBody className="py-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  You have filled in student details that have not been submitted yet. If you close now, these changes will be lost.
                </ModalBody>
                <ModalFooter className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="flat"
                    className="text-xs font-bold rounded-lg cursor-pointer"
                    onPress={() => setShowDiscardConfirm(false)}
                  >
                    Keep Editing
                  </Button>
                  <Button
                    size="sm"
                    color="danger"
                    className="text-xs font-bold rounded-lg cursor-pointer"
                    onPress={confirmDiscard}
                  >
                    Discard & Close
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
      )}
    </>
  );
};
