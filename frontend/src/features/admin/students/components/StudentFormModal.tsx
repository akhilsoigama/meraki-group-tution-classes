import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Tabs,
  Tab,
  Avatar,
  Chip,
} from "@heroui/react";
import {
  GraduationCap,
  Pencil,
  User,
  Phone,
  Mail,
  Hash,
  School,
  Calendar,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Users,
} from "lucide-react";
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
          newErrors.rollNo = `Roll #${trimmedRoll} is already assigned to an active student in ${formData.className} (${formData.batch})`;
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

  const isPhoneValid = /^[6-9]\d{9}$/.test(formData.phone.trim());
  const isParentPhoneValid = /^[6-9]\d{9}$/.test(formData.parentPhone.trim());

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
          backdrop: "bg-slate-900/60 backdrop-blur-xs",
          base: "border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl max-h-[92vh] overflow-hidden flex flex-col mx-2 sm:mx-auto my-auto",
          header: "border-b border-zinc-100 dark:border-zinc-800 py-3 px-4 sm:px-6 shrink-0",
          body: "p-0 overflow-y-auto flex-1",
          footer: "border-t border-zinc-100 dark:border-zinc-800 py-3 px-4 sm:px-6 shrink-0 bg-zinc-50/50 dark:bg-zinc-900/50",
        }}
      >
        <ModalContent>
          {() => (
            <>
              {/* Modal Header */}
              <ModalHeader className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center shrink-0">
                    {isEdit ? <Pencil className="w-5 h-5" /> : <GraduationCap className="w-5 h-5" />}
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white font-heading">
                      {isEdit ? `Edit Student: ${formData.name || "Student Profile"}` : "Student Admission & Enrollment"}
                    </h2>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                      {isEdit
                        ? "Update personal records, batch allocation, or fee cycle."
                        : "Official admission record with 3-step structured verification."}
                    </p>
                  </div>
                </div>

                {isDirty && (
                  <Chip size="sm" variant="flat" color="warning" className="text-[10px] font-bold">
                    Unsaved
                  </Chip>
                )}
              </ModalHeader>

              {/* Multi-Tab Navigation */}
              <div className="px-3 sm:px-6 pt-2 pb-1.5 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/40 dark:bg-zinc-900/40 overflow-x-auto no-scrollbar">
                <Tabs
                  selectedKey={activeTab}
                  onSelectionChange={(key) => setActiveTab(String(key))}
                  aria-label="Student Enrollment Steps"
                  color="primary"
                  variant="underlined"
                  classNames={{
                    tabList: "gap-2 sm:gap-6 p-0 w-full overflow-x-auto no-scrollbar",
                    tab: "h-9 px-1.5 sm:px-1 text-[11px] sm:text-xs font-heading font-bold shrink-0",
                    cursor: "bg-meraki-teal",
                  }}
                >
                  <Tab
                    key="personal"
                    title={
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <User className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">1. </span>
                        <span>Personal</span>
                        <span className="hidden sm:inline"> Details</span>
                        {isPhoneValid && formData.name.length >= 3 && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                        )}
                      </div>
                    }
                  />
                  <Tab
                    key="academic"
                    title={
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <School className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">2. </span>
                        <span>Academic</span>
                        <span className="hidden sm:inline"> Info</span>
                      </div>
                    }
                  />
                  <Tab
                    key="batch-fee"
                    title={
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">3. </span>
                        <span>Fee & Batch</span>
                        <span className="hidden sm:inline"> Allocation</span>
                        {formData.rollNo.trim() && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                        )}
                      </div>
                    }
                  />
                </Tabs>
              </div>

              {/* Modal Body: Active Tab Content */}
              <ModalBody className="p-4 sm:p-6 space-y-4">
                {/* ==================================================== */}
                {/* TAB 1: PERSONAL DETAILS                              */}
                {/* ==================================================== */}
                {activeTab === "personal" && (
                  <div className="space-y-4 animate-fadeIn">
                    {/* Photo Upload & Identity Banner with HeroUI Avatar & CommonFileDropzone */}
                    <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-4">
                      <div className="flex flex-col items-center gap-1.5 shrink-0">
                        <Avatar
                          src={formData.photoUrl || undefined}
                          name={formData.name || "S"}
                          className="w-20 h-20 rounded-2xl text-xl font-bold bg-meraki-teal/15 text-meraki-teal border-2 border-white dark:border-zinc-700 shadow-sm"
                        />
                        <span className="text-[10px] font-semibold text-meraki-muted dark:text-zinc-400">
                          Live Avatar
                        </span>
                      </div>

                      <div className="flex-1 w-full min-w-0">
                        <CommonFileDropzone
                          label="Student Passport Photo"
                          helperText="JPG, PNG, WEBP up to 5MB"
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <CommonInput
                        label="Student Full Name"
                        placeholder="e.g. Rahul Sharma"
                        required
                        autoFocus
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        error={errors.name}
                        startContent={<User className="w-4 h-4 text-zinc-400" />}
                      />

                      <CommonInput
                        label="Student Mobile Number"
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
                        startContent={<Phone className="w-4 h-4 text-zinc-400" />}
                        endContent={
                          isPhoneValid ? (
                            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                            </span>
                          ) : null
                        }
                        helperText="Login ID & SMS notices for student"
                      />
                    </div>

                    {/* Email & Date of Birth */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <CommonInput
                        label="Email Address (Optional)"
                        placeholder="rahul@example.com"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        error={errors.email}
                        startContent={<Mail className="w-4 h-4 text-zinc-400" />}
                        helperText="For sending welcome credentials & reports"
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

                    {/* Date of Admission */}
                    <div className="pt-1">
                      <CommonDatePicker
                        label="Date of Admission (DOA)"
                        value={formData.dateOfAdmission}
                        onChange={(d) => handleChange("dateOfAdmission", d)}
                        helperText="Admission date for calculating official attendance & fee cycle"
                      />
                    </div>
                  </div>
                )}

              
                {activeTab === "academic" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-3.5 rounded-xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/60 dark:border-teal-800/40 text-xs text-meraki-deep-teal dark:text-teal-300">
                      <p className="font-bold flex items-center gap-1.5 font-heading">
                        <GraduationCap className="w-4 h-4 text-meraki-teal shrink-0" />
                        Academic Profile & Parent Contact
                      </p>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                        Helps teachers baseline the student's foundation and establish direct communication with parents.
                      </p>
                    </div>

                    {/* Class & School Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                        placeholder="e.g. St. Xavier's High School"
                        value={formData.schoolName}
                        onChange={(e) => handleChange("schoolName", e.target.value)}
                        startContent={<School className="w-4 h-4 text-zinc-400" />}
                      />
                    </div>

                    {/* Parent Phone */}
                    <CommonInput
                      label="Parent / Guardian WhatsApp Number"
                      placeholder="10-digit WhatsApp number"
                      type="tel"
                      maxLength={10}
                      value={formData.parentPhone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                        handleChange("parentPhone", val);
                      }}
                      error={errors.parentPhone}
                      startContent={<Users className="w-4 h-4 text-zinc-400" />}
                      endContent={
                        isParentPhoneValid ? (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                          </span>
                        ) : null
                      }
                      helperText="Official WhatsApp recipient for daily attendance alerts & fee receipts"
                    />
                  </div>
                )}

                {/* ==================================================== */}
                {/* TAB 3: BATCH & FEE ALLOCATION                        */}
                {/* ==================================================== */}
                {activeTab === "batch-fee" && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-300">
                      <p className="font-bold flex items-center gap-1.5 font-heading">
                        <CreditCard className="w-4 h-4 text-amber-600 shrink-0" />
                        Batch Schedule & Installment Schedule
                      </p>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                        Configures slot timings, institute roll number, and automatic recurring payment tracker.
                      </p>
                    </div>

                    {/* Batch Cycle & Roll No */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                        placeholder="e.g. 101, 202, 901"
                        required
                        value={formData.rollNo}
                        onChange={(e) => handleChange("rollNo", e.target.value)}
                        error={errors.rollNo}
                        startContent={<Hash className="w-4 h-4 text-zinc-400" />}
                        helperText="Unique identifier for marks & attendance tracking"
                      />
                    </div>

                    {/* Payment Plan & Fee Due Day */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <CommonInput
                        label="Total 6-Month Course Fee (₹)"
                        placeholder="10800"
                        value={formData.totalCourseFee}
                        onChange={(e) => handleChange("totalCourseFee", e.target.value)}
                        startContent={<span className="text-xs font-mono font-bold text-zinc-400">₹</span>}
                        helperText="Total course value across the academic semester"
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
              <ModalFooter className="flex items-center justify-between">
                <div>
                  {activeTab !== "personal" && (
                    <Button
                      size="sm"
                      variant="flat"
                      startContent={<ArrowLeft className="w-3.5 h-3.5" />}
                      className="text-xs font-bold rounded-xl h-10 sm:h-9 touch-manipulation cursor-pointer"
                      onPress={() => {
                        if (activeTab === "batch-fee") setActiveTab("academic");
                        else if (activeTab === "academic") setActiveTab("personal");
                      }}
                    >
                      Back
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="light"
                    className="text-xs font-bold text-zinc-600 dark:text-zinc-400 rounded-xl h-10 sm:h-9 touch-manipulation cursor-pointer"
                    onPress={handleSafeClose}
                  >
                    Cancel
                  </Button>

                  {activeTab !== "batch-fee" ? (
                    <Button
                      size="sm"
                      color="primary"
                      endContent={<ArrowRight className="w-3.5 h-3.5" />}
                      className="text-xs font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white rounded-xl shadow-xs h-10 sm:h-9 touch-manipulation cursor-pointer font-heading"
                      onPress={handleNextTab}
                    >
                      {activeTab === "personal" ? "Next: Academic Info" : "Next: Fee & Batch"}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      color="primary"
                      isLoading={isSubmitting}
                      className="text-xs font-bold bg-meraki-teal hover:bg-meraki-teal-hover text-white rounded-xl shadow-xs h-10 sm:h-9 touch-manipulation cursor-pointer font-heading px-4 sm:px-5"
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
            base: "border border-amber-200 dark:border-amber-900 bg-white dark:bg-zinc-900 rounded-2xl p-2",
          }}
        >
          <ModalContent>
            {() => (
              <>
                <ModalHeader className="flex items-center gap-2 text-amber-600">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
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
