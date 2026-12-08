import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Avatar,
  Button,
  Chip,
  Tabs,
  Tab,
  Divider,
} from "@heroui/react";
import {
  HeroUserIcon as User,
  HeroPhoneIcon as Phone,
  HeroMailIcon as Mail,
  HeroBuildingIcon as School,
  HeroCalendarIcon as Calendar,
  HeroMapPinIcon as MapPin,
  HeroScaleIcon as CreditCard,
  HeroKeyIcon as KeyRound,
  HeroCheckIcon as Save,
  HeroCheckCircleIcon as CheckCircle2,
  HeroClockIcon as Clock,
  HeroCameraIcon as Camera,
  HeroGridIcon as Hash,
  HeroShieldIcon as ShieldCheck,
  HeroBuildingIcon as Building,
} from "../../../components/common/HeroIcons";
import { toast } from "sonner";
import { api } from "../../../lib/api";
import { getSession, setSession } from "../../../lib/auth";
import { SEOHead } from "../../../components/common";
import { CommonInput } from "../../../components/common";
import { CommonFileDropzone } from "../../../components/common";

export default function StudentProfilePage() {
  const { user, token } = getSession();
  const [activeTab, setActiveTab] = useState<string>("academic");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Student Profile Data
  const [profile, setProfile] = useState<any>({
    name: user?.name || "",
    phone: user?.phone || "",
    email: (user as any)?.email || "",
    photoUrl: (user as any)?.photoUrl || "",
    rollNo: user?.rollNo || "",
    className: user?.className || "10th",
    batch: user?.batch || "Batch A",
    parentPhone: (user as any)?.parentPhone || "",
    schoolName: (user as any)?.schoolName || "",
    dob: (user as any)?.dob || "",
    address: (user as any)?.address || "",
    paymentPlan: (user as any)?.paymentPlan || "1_MONTH",
    feeDueDay: (user as any)?.feeDueDay || 5,
    dateOfAdmission: (user as any)?.dateOfAdmission || "",
  });

  // Password Form State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const res = await api.auth.getProfile();
      if (res.success && res.profile) {
        setProfile((prev: any) => ({
          ...prev,
          ...res.profile,
        }));

        // Update local session
        if (user && token) {
          setSession(token, {
            ...user,
            name: res.profile.name || user.name,
            phone: res.profile.phone || user.phone,
            photoUrl: res.profile.photoUrl,
            email: res.profile.email,
            rollNo: res.profile.rollNo || user.rollNo,
            batch: res.profile.batch || user.batch,
            className: res.profile.className || user.className,
          });
        }
      }
    } catch {
      // fallback
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setIsSaving(true);
    try {
      const res = await api.auth.updateProfile({
        name: profile.name,
        phone: profile.phone,
        email: profile.email || undefined,
        photoUrl: profile.photoUrl || undefined,
        address: profile.address || undefined,
        dob: profile.dob || undefined,
      });

      if (res.success && res.profile) {
        toast.success("Profile details updated successfully!");
        if (user && token) {
          setSession(token, {
            ...user,
            name: res.profile.name,
            phone: res.profile.phone,
            photoUrl: res.profile.photoUrl,
            email: res.profile.email,
          });
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Direct file input for avatar camera button
  const handleNativeFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePhotoChange(file);
    }
  };

  const handlePhotoChange = (file: File | null) => {
    if (!file) {
      setProfile((p: any) => ({ ...p, photoUrl: "" }));
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setProfile((p: any) => ({ ...p, photoUrl: base64 }));
      toast.success("Student photo loaded! Click Save to apply.");
    };
    reader.readAsDataURL(file);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }

    setIsChangingPass(true);
    try {
      await api.auth.changePassword({
        oldPassword,
        newPassword,
      });
      toast.success("Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setIsChangingPass(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <SEOHead
        title="My Student Profile"
        description="View your enrolled academic records, batch schedule, parent WhatsApp contact, and profile avatar."
      />

      {/* ======================================================== */}
      {/* 1. STUDENT PROFILE UNIFIED HERO (DUAL-MODE THEME)        */}
      {/* ======================================================== */}
      <Card className="border border-teal-100/80 dark:border-zinc-800 bg-gradient-to-br from-teal-50/70 via-white to-slate-50 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-950 text-zinc-900 dark:text-white shadow-sm dark:shadow-xl rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-meraki-teal/10 dark:bg-meraki-teal/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Top Bar: Portal Pill + Save Action */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 bg-meraki-teal/10 dark:bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-meraki-teal/20 dark:border-white/10 text-meraki-deep-teal dark:text-white font-mono text-xs font-bold shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              <span>Student Learning Portal</span>
            </div>

            <Button
              size="sm"
              onPress={() => handleSaveProfile()}
              isLoading={isSaving}
              startContent={<Save size={15} />}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold text-xs rounded-xl h-10 px-5 font-heading shadow-sm transition-transform hover:scale-105 active:scale-95"
            >
              Save Profile
            </Button>
          </div>

          {/* Identity Section: Avatar + Name & Metadata Pills */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left pt-1">
            {/* Pristine Circular Avatar with 1-Click Camera Upload */}
            <div className="relative group shrink-0">
              <Avatar
                src={profile.photoUrl || undefined}
                name={profile.name ? profile.name.charAt(0).toUpperCase() : "S"}
                size="lg"
                isBordered
                color="primary"
                className="w-24 h-24 sm:w-28 sm:h-28 text-3xl font-black font-heading bg-meraki-teal/15 dark:bg-meraki-teal/20 text-meraki-teal dark:text-teal-300 ring-4 ring-meraki-teal/20 dark:ring-meraki-teal/40 shadow-xl object-cover"
              />

              {/* 1-Click Camera Button Badge */}
              <label
                htmlFor="student-avatar-upload-input"
                className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-lg flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 border-2 border-white dark:border-zinc-900"
                title="Upload / Change Student Photo"
              >
                <Camera size={16} />
                <input
                  id="student-avatar-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleNativeFileInput}
                  className="hidden"
                />
              </label>
            </div>

            {/* Name, Badges & Pills */}
            <div className="space-y-2.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-heading tracking-tight">
                  {profile.name || "Student"}
                </h1>
                <Chip
                  size="sm"
                  color="primary"
                  variant="flat"
                  className="font-bold text-xs font-mono bg-blue-500/15 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30"
                >
                  Roll {profile.rollNo || "N/A"}
                </Chip>
                <Chip
                  size="sm"
                  color="success"
                  variant="flat"
                  className="font-bold text-[10px] font-mono bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                >
                  Active Student
                </Chip>
                <Chip
                  size="sm"
                  variant="flat"
                  className="bg-teal-500/15 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 font-bold text-[11px] font-heading border border-teal-500/30"
                >
                  Class {profile.className || "10th"}
                </Chip>
              </div>

              {/* Metadata Pills */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-800 text-xs font-mono text-zinc-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs">
                  <Phone size={12} className="text-meraki-teal dark:text-teal-400 shrink-0" />
                  +91 {profile.phone}
                </span>

                {profile.parentPhone && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-800 text-xs font-mono text-zinc-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">WA</span>
                    Parent: +91 {profile.parentPhone}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 dark:bg-teal-500/20 text-xs font-heading font-bold text-teal-800 dark:text-teal-300 border border-teal-500/20 dark:border-teal-500/30">
                  <Building size={12} className="shrink-0" />
                  Meraki Tuitions
                </span>
              </div>
            </div>
          </div>

          <Divider className="opacity-40 dark:opacity-20 my-2" />

          {/* Quick ERP Student Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 flex items-center gap-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                <Clock size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-heading block">
                  Batch & Daily Slot
                </span>
                <p className="text-xs font-bold text-zinc-900 dark:text-white font-mono truncate">
                  {profile.batch || "Batch A"} • {profile.batch?.includes("Batch B") ? "TTS (5:30–7:30 PM)" : "MWF (3:30–5:30 PM)"}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 flex items-center gap-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <CreditCard size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-heading block">
                  Tuition Fee Plan
                </span>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-300 font-heading truncate">
                  {profile.paymentPlan === "2_MONTHS" ? "Bi-Monthly (₹3,600)" : "Monthly (₹1,800)"} • Due {profile.feeDueDay || 5}th
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 flex items-center gap-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <School size={18} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-heading block">
                  Enrolled School
                </span>
                <p className="text-xs font-bold text-zinc-900 dark:text-white font-heading truncate">
                  {profile.schoolName || "Regular School"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* ======================================================== */}
      {/* 2. SEGMENTED TABS & FORM SECTIONS                        */}
      {/* ======================================================== */}
      <Tabs
        selectedKey={activeTab}
        onSelectionChange={(key) => setActiveTab(String(key))}
        aria-label="Student Profile Options"
        variant="solid"
        classNames={{
          tabList: "gap-1.5 p-1.5 bg-slate-100 dark:bg-zinc-800/80 rounded-2xl border border-slate-200/60 dark:border-zinc-700/60",
          tab: "h-9 px-4 text-xs font-heading font-bold rounded-xl data-[selected=true]:bg-white dark:data-[selected=true]:bg-zinc-900 data-[selected=true]:text-meraki-teal dark:data-[selected=true]:text-teal-400 data-[selected=true]:shadow-sm transition-all",
          cursor: "hidden",
        }}
      >
        {/* TAB 1: Academic & Batch Info */}
        <Tab
          key="academic"
          title={
            <div className="flex items-center gap-2">
              <School size={15} />
              <span>Academic Details</span>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {/* Left 2 Cols: Academic Details */}
            <Card className="md:col-span-2 border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-2xl p-5 space-y-5">
              <CardHeader className="p-0 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Institute Academic Profile
                  </h2>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400">
                    Official enrollment details registered with Meraki Tuition Classes.
                  </p>
                </div>
              </CardHeader>

              <Divider className="opacity-60" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading flex items-center gap-1.5">
                    <Hash size={12} className="text-meraki-teal" />
                    Institute Roll Number
                  </span>
                  <p className="text-sm font-bold text-meraki-deep-teal dark:text-white font-mono">
                    Roll {profile.rollNo || "N/A"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading flex items-center gap-1.5">
                    <School size={12} className="text-meraki-teal" />
                    Class / Standard
                  </span>
                  <p className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Class {profile.className || "10th"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading flex items-center gap-1.5">
                    <Clock size={12} className="text-meraki-teal" />
                    Batch & Daily Slot
                  </span>
                  <p className="text-sm font-bold text-meraki-deep-teal dark:text-white font-mono">
                    {profile.batch || "Batch A"}
                  </p>
                  <p className="text-[11px] text-zinc-500 font-mono">
                    {profile.batch?.includes("Batch B") ? "TTS (5:30–7:30 PM)" : "MWF (3:30–5:30 PM)"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading flex items-center gap-1.5">
                    <School size={12} className="text-meraki-teal" />
                    Regular School
                  </span>
                  <p className="text-sm font-bold text-meraki-deep-teal dark:text-white truncate">
                    {profile.schoolName || "Not specified"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading flex items-center gap-1.5">
                    <Calendar size={12} className="text-meraki-teal" />
                    Date of Admission
                  </span>
                  <p className="text-sm font-bold text-meraki-deep-teal dark:text-white font-mono">
                    {formatDate(profile.dateOfAdmission)}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading flex items-center gap-1.5">
                    <Calendar size={12} className="text-meraki-teal" />
                    Date of Birth
                  </span>
                  <p className="text-sm font-bold text-meraki-deep-teal dark:text-white font-mono">
                    {formatDate(profile.dob)}
                  </p>
                </div>
              </div>
            </Card>

            {/* Right Col: Photo Dropzone */}
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-2xl p-5 space-y-4">
              <CardHeader className="p-0">
                <div className="flex items-center gap-2">
                  <Camera size={16} className="text-meraki-teal" />
                  <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Student Photo
                  </h3>
                </div>
              </CardHeader>

              <p className="text-xs text-meraki-muted dark:text-zinc-400">
                Update your official photo. It will appear on marksheets and the student dashboard.
              </p>

              <CommonFileDropzone
                label="Upload Student Photo"
                helperText="JPG, PNG, WEBP up to 5MB"
                accept={{
                  "image/*": [".jpg", ".jpeg", ".png", ".webp"],
                }}
                maxSize={5 * 1024 * 1024}
                currentFileUrl={profile.photoUrl || null}
                onFileChange={handlePhotoChange}
              />
            </Card>
          </div>
        </Tab>

        {/* TAB 2: Contact & Parent Info */}
        <Tab
          key="contact"
          title={
            <div className="flex items-center gap-2">
              <Phone size={15} />
              <span>Contact & Parent Info</span>
            </div>
          }
        >
          <div className="max-w-2xl pt-4">
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-2xl p-5 space-y-5">
              <CardHeader className="p-0">
                <div>
                  <h2 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Contact & Communication
                  </h2>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400">
                    Parent WhatsApp contact and student residential address.
                  </p>
                </div>
              </CardHeader>

              <Divider className="opacity-60" />

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CommonInput
                    label="Student Mobile Number"
                    type="tel"
                    disabled
                    value={profile.phone}
                    placeholder="Student Mobile"
                    startContent={<Phone size={15} className="text-meraki-muted" />}
                    helperText="Official student login ID"
                  />

                  <CommonInput
                    label="Parent WhatsApp Mobile"
                    type="tel"
                    disabled
                    value={profile.parentPhone || "Not specified"}
                    placeholder="Parent WhatsApp"
                    startContent={<Phone size={15} className="text-meraki-muted" />}
                    helperText="Used for fee reminders & test reports"
                  />
                </div>

                <CommonInput
                  label="Email Address"
                  type="email"
                  value={profile.email || ""}
                  onValueChange={(val) => setProfile((p: any) => ({ ...p, email: val }))}
                  placeholder="student@example.com"
                  startContent={<Mail size={15} className="text-meraki-muted" />}
                  helperText="For receiving study materials and announcement notices"
                />

                <CommonInput
                  label="Residential Address"
                  value={profile.address || ""}
                  onValueChange={(val) => setProfile((p: any) => ({ ...p, address: val }))}
                  placeholder="House No, Area, Landmark"
                  startContent={<MapPin size={15} className="text-meraki-muted" />}
                />

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    isLoading={isSaving}
                    startContent={<Save size={15} />}
                    className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold text-xs rounded-xl h-10 px-5 font-heading shadow-xs"
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </Tab>

        {/* TAB 3: Fee Plan & Admission Info */}
        <Tab
          key="fees"
          title={
            <div className="flex items-center gap-2">
              <CreditCard size={15} />
              <span>Fee Plan</span>
            </div>
          }
        >
          <div className="max-w-2xl pt-4">
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <CreditCard size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
                    Fee Installment Plan
                  </h3>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400">
                    Assigned tuition payment schedule.
                  </p>
                </div>
              </div>

              <Divider className="opacity-60" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading">
                    Installment Plan
                  </span>
                  <p className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                    {profile.paymentPlan === "2_MONTHS" ? "Bi-Monthly Plan (₹3,600)" : "Monthly Plan (₹1,800)"}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {profile.paymentPlan === "2_MONTHS" ? "Paid once every 2 months" : "Paid once every month"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted font-heading">
                    Due Date Cycle
                  </span>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                    Due on {profile.feeDueDay || 5}th
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {profile.paymentPlan === "2_MONTHS" ? "Every 2 months" : "Every month"}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </Tab>

        {/* TAB 4: Security */}
        <Tab
          key="security"
          title={
            <div className="flex items-center gap-2">
              <KeyRound size={15} />
              <span>Password</span>
            </div>
          }
        >
          <div className="max-w-xl pt-4">
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-2xl p-5 space-y-5">
              <CardHeader className="p-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Change Student Password
                    </h2>
                    <p className="text-xs text-meraki-muted dark:text-zinc-400">
                      Update your password for student portal login.
                    </p>
                  </div>
                </div>
              </CardHeader>

              <Divider className="opacity-60" />

              <form onSubmit={handleChangePassword} className="space-y-4">
                <CommonInput
                  label="Current Password"
                  required
                  type="password"
                  value={oldPassword}
                  onValueChange={setOldPassword}
                  placeholder="Enter current password"
                  startContent={<KeyRound size={15} className="text-meraki-muted" />}
                />

                <CommonInput
                  label="New Password"
                  required
                  type="password"
                  value={newPassword}
                  onValueChange={setNewPassword}
                  placeholder="At least 6 characters"
                  startContent={<KeyRound size={15} className="text-meraki-muted" />}
                />

                <CommonInput
                  label="Confirm New Password"
                  required
                  type="password"
                  value={confirmPassword}
                  onValueChange={setConfirmPassword}
                  placeholder="Re-enter new password"
                  startContent={<CheckCircle2 size={15} className="text-meraki-muted" />}
                />

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    isLoading={isChangingPass}
                    className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold text-xs rounded-xl h-10 px-5 font-heading shadow-xs"
                  >
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </Tab>
      </Tabs>
    </div>
  );
}
