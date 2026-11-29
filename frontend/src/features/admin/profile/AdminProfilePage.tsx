import React, { useState, useEffect } from "react";
import {
  Card,
  Avatar,
  Button,
  Chip,
  Tabs,
  Tab,
  Divider,
} from "@heroui/react";
import {
  User,
  Phone,
  Mail,
  ShieldCheck,
  Building,
  KeyRound,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
  Camera,
  Layers,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../lib/api";
import { getSession, setSession } from "../../../lib/auth";
import { SEOHead } from "../../../components/common";
import { CommonInput } from "../../../components/common";
import { CommonFileDropzone } from "../../../components/common";

export default function AdminProfilePage() {
  const { user, token } = getSession();
  const [activeTab, setActiveTab] = useState<string>("personal");
  const [, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingInstitute, setIsSavingInstitute] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Profile Form State - Dedicated Admin Identity
  const [name, setName] = useState(() => {
    return user?.role === "ADMIN" && user.name !== "Akhil Soigama" ? user.name : "Institute Admin";
  });
  const [phone, setPhone] = useState(() => {
    return user?.role === "ADMIN" && user.phone !== "9823423424" ? user.phone : "9999999999";
  });
  const [email, setEmail] = useState(() => {
    return user?.role === "ADMIN" && (user as any)?.email && !(user as any)?.email?.includes("akhilsoigama")
      ? (user as any).email
      : "admin@merakituitions.com";
  });
  const [photoUrl, setPhotoUrl] = useState(() => {
    return user?.role === "ADMIN" && user?.name === "Akhil Soigama" ? "" : ((user as any)?.photoUrl || "");
  });

  // Institute Settings State (Persistent across sessions)
  const [instituteName, setInstituteName] = useState(() => {
    return localStorage.getItem("meraki_inst_name") || "Meraki Group Tuition Classes";
  });
  const [instituteAddress, setInstituteAddress] = useState(() => {
    return localStorage.getItem("meraki_inst_address") || "Main Campus, Coaching Hub, City Center";
  });
  const [supportPhone, setSupportPhone] = useState(() => {
    return localStorage.getItem("meraki_inst_support") || "9999999999";
  });
  const [slot1Time, setSlot1Time] = useState(() => {
    return localStorage.getItem("meraki_inst_slot1") || "3:30 PM — 5:30 PM";
  });
  const [slot2Time, setSlot2Time] = useState(() => {
    return localStorage.getItem("meraki_inst_slot2") || "5:30 PM — 7:30 PM";
  });
  const [batchDays, setBatchDays] = useState(() => {
    return localStorage.getItem("meraki_inst_batch_days") || "MWF & TTS (Batch A & Batch B)";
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
        const isStudentLeak = user?.role === "ADMIN" && (res.profile.phone === "9823423424" || res.profile.name === "Akhil Soigama" || res.profile.role === "STUDENT");
        const resolvedName = isStudentLeak ? "Institute Admin" : (res.profile.name || "Institute Admin");
        const resolvedPhone = isStudentLeak ? "9999999999" : (res.profile.phone || "9999999999");
        const resolvedEmail = isStudentLeak ? "admin@merakituitions.com" : (res.profile.email || "admin@merakituitions.com");
        const resolvedPhoto = isStudentLeak ? "" : (res.profile.photoUrl || "");

        setName(resolvedName);
        setPhone(resolvedPhone);
        setEmail(resolvedEmail);
        setPhotoUrl(resolvedPhoto);

        if (user && token) {
          setSession(token, {
            ...user,
            name: resolvedName,
            phone: resolvedPhone,
            photoUrl: resolvedPhoto || undefined,
            email: resolvedEmail,
          });
        }
      }
    } catch {
      // safely fallback
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }

    setIsSaving(true);
    try {
      const res = await api.auth.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        photoUrl: photoUrl || undefined,
      });

      if (res.success && res.profile) {
        toast.success("Profile updated successfully!");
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
      setPhotoUrl("");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPhotoUrl(base64);
      toast.success("Profile picture updated! Click 'Save Profile' to apply.");
    };
    reader.readAsDataURL(file);
  };

  const handleSaveInstituteSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingInstitute(true);
    try {
      localStorage.setItem("meraki_inst_name", instituteName.trim());
      localStorage.setItem("meraki_inst_address", instituteAddress.trim());
      localStorage.setItem("meraki_inst_support", supportPhone.trim());
      localStorage.setItem("meraki_inst_slot1", slot1Time.trim());
      localStorage.setItem("meraki_inst_slot2", slot2Time.trim());
      localStorage.setItem("meraki_inst_batch_days", batchDays.trim());
      toast.success("Institute settings saved successfully!");
    } catch {
      toast.error("Failed to save institute settings");
    } finally {
      setIsSavingInstitute(false);
    }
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

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <SEOHead
        title="Admin Profile & Settings"
        description="Executive administration profile, avatar branding, and institute security credentials."
      />

      {/* ======================================================== */}
      {/* 1. CLEAN EXECUTIVE PROFILE HERO CARD                     */}
      {/* ======================================================== */}
      <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          {/* Left: Avatar + Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            {/* Circular Avatar with 1-Click Camera Upload */}
            <div className="relative group shrink-0">
              <Avatar
                src={photoUrl || undefined}
                name={name ? name.charAt(0).toUpperCase() : "A"}
                size="lg"
                isBordered
                color="primary"
                className="w-24 h-24 sm:w-28 sm:h-28 text-3xl font-black font-heading bg-meraki-teal/15 dark:bg-meraki-teal/20 text-meraki-teal dark:text-teal-300 ring-4 ring-meraki-teal/20 dark:ring-meraki-teal/40 shadow-xs object-cover"
              />

              {/* 1-Click Camera Button Badge */}
              <label
                htmlFor="avatar-upload-input"
                className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-meraki-teal hover:bg-meraki-teal-hover text-white shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 border-2 border-white dark:border-zinc-900"
                title="Upload / Change Profile Picture"
              >
                <Camera size={16} />
                <input
                  id="avatar-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleNativeFileInput}
                  className="hidden"
                />
              </label>
            </div>

            {/* Name & Contact Details */}
            <div className="space-y-3 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-heading tracking-tight">
                {name || "Institute Admin"}
              </h1>

              {/* Clean Contact Metadata Pills */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-mono text-zinc-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700/60">
                  <Phone size={12} className="text-meraki-teal shrink-0" />
                  +91 {phone}
                </span>

                {email && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-mono text-zinc-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700/60">
                    <Mail size={12} className="text-meraki-teal shrink-0" />
                    {email}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/40 text-xs font-heading font-bold text-meraki-deep-teal dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/40">
                  <Building size={12} className="shrink-0" />
                  {instituteName || "Meraki Tuitions"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Save Profile Action Button */}
          <div className="shrink-0 self-center sm:self-start">
            <Button
              size="sm"
              onPress={() => handleSaveProfile()}
              isLoading={isSaving}
              startContent={<Save size={15} />}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold text-xs rounded-xl h-10 px-5 font-heading shadow-xs transition-transform hover:scale-105 active:scale-95"
            >
              Save Profile
            </Button>
          </div>
        </div>
      </Card>

      {/* ======================================================== */}
      {/* 2. SEGMENTED TABS & EDITABLE FORM SECTIONS               */}
      {/* ======================================================== */}
      <Tabs
        selectedKey={activeTab}
        onSelectionChange={(key) => setActiveTab(String(key))}
        aria-label="Admin Profile Options"
        variant="solid"
        classNames={{
          tabList: "gap-1.5 p-1.5 bg-slate-100 dark:bg-zinc-800/80 rounded-2xl border border-slate-200/60 dark:border-zinc-700/60",
          tab: "h-9 px-4 text-xs font-heading font-bold rounded-xl data-[selected=true]:bg-white dark:data-[selected=true]:bg-zinc-900 data-[selected=true]:shadow-xs text-zinc-600 dark:text-zinc-400 data-[selected=true]:text-meraki-teal transition-all",
        }}
      >
        {/* TAB 1: Personal Details */}
        <Tab
          key="personal"
          title={
            <div className="flex items-center gap-2">
              <User size={15} />
              <span>Personal Details</span>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-3">
            {/* Form Inputs (2 Columns) */}
            <Card className="md:col-span-2 border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Account Profile Details
                  </h2>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-0.5">
                    Official personal records and credentials for educator access.
                  </p>
                </div>
              </div>

              <Divider className="opacity-60" />

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CommonInput
                    label="Full Name"
                    required
                    value={name}
                    onValueChange={setName}
                    placeholder="e.g. Akhil Soigama"
                    startContent={<User size={15} className="text-meraki-muted" />}
                  />

                  <CommonInput
                    label="Mobile Number (Login ID)"
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onValueChange={setPhone}
                    placeholder="10-digit mobile number"
                    startContent={<Phone size={15} className="text-meraki-muted" />}
                  />
                </div>

                <CommonInput
                  label="Official Email Address"
                  type="email"
                  value={email}
                  onValueChange={setEmail}
                  placeholder="admin@meraki.com"
                  startContent={<Mail size={15} className="text-meraki-muted" />}
                  helperText="Used for system alerts, welcome notices, and password recovery."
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

            {/* Photo Dropzone (1 Column) */}
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Camera size={16} className="text-meraki-teal" />
                <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                  Avatar Photo
                </h3>
              </div>

              <p className="text-xs text-meraki-muted dark:text-zinc-400">
                Drag and drop your high-resolution portrait or browse to update your avatar.
              </p>

              <CommonFileDropzone
                label="Upload New Photo"
                helperText="JPG, PNG, WEBP up to 5MB"
                accept={{
                  "image/*": [".jpg", ".jpeg", ".png", ".webp"],
                }}
                maxSize={5 * 1024 * 1024}
                currentFileUrl={photoUrl || null}
                onFileChange={handlePhotoChange}
              />
            </Card>
          </div>
        </Tab>

        {/* TAB 2: Institute Configuration & Timings (FULLY EDITABLE) */}
        <Tab
          key="institute"
          title={
            <div className="flex items-center gap-2">
              <Building size={15} />
              <span>Institute Info & Timings</span>
            </div>
          }
        >
          <div className="pt-3 max-w-3xl space-y-4">
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-meraki-deep-teal dark:text-white font-heading">
                    Institute Branding & Academic Schedule
                  </h3>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400">
                    Customize your coaching center name, address, daily slots, and batch cycles.
                  </p>
                </div>
              </div>

              <Divider className="opacity-60" />

              <form onSubmit={handleSaveInstituteSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CommonInput
                    label="Institute / Coaching Name"
                    required
                    value={instituteName}
                    onValueChange={setInstituteName}
                    placeholder="e.g. Meraki Group Tuition Classes"
                    startContent={<Building size={15} className="text-meraki-muted" />}
                  />

                  <CommonInput
                    label="Support / Office Contact"
                    type="tel"
                    value={supportPhone}
                    onValueChange={setSupportPhone}
                    placeholder="Office mobile number"
                    startContent={<Phone size={15} className="text-meraki-muted" />}
                  />
                </div>

                <CommonInput
                  label="Campus Address / Landmark"
                  value={instituteAddress}
                  onValueChange={setInstituteAddress}
                  placeholder="e.g. 2nd Floor, City Center, Main Road"
                  startContent={<MapPin size={15} className="text-meraki-muted" />}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <CommonInput
                    label="Slot 1 (Afternoon Session)"
                    value={slot1Time}
                    onValueChange={setSlot1Time}
                    placeholder="3:30 PM — 5:30 PM"
                    startContent={<Clock size={15} className="text-meraki-teal" />}
                    helperText="Default timing for regular class tests & lectures"
                  />

                  <CommonInput
                    label="Slot 2 (Evening Session)"
                    value={slot2Time}
                    onValueChange={setSlot2Time}
                    placeholder="5:30 PM — 7:30 PM"
                    startContent={<Clock size={15} className="text-meraki-teal" />}
                    helperText="Default timing for lectures & doubt solving"
                  />
                </div>

                <CommonInput
                  label="Batch Schedule & Cycles"
                  value={batchDays}
                  onValueChange={setBatchDays}
                  placeholder="MWF & TTS (Batch A & Batch B)"
                  startContent={<Sparkles size={15} className="text-meraki-muted" />}
                  helperText="Sunday is reserved for Grand Tests & Workshops"
                />

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    isLoading={isSavingInstitute}
                    startContent={<Save size={15} />}
                    className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold text-xs rounded-xl h-10 px-5 font-heading shadow-xs"
                  >
                    Save Institute Settings
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </Tab>

        {/* TAB 3: Password & Security */}
        <Tab
          key="security"
          title={
            <div className="flex items-center gap-2">
              <KeyRound size={15} />
              <span>Password & Security</span>
            </div>
          }
        >
          <div className="max-w-xl pt-3">
            <Card className="border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs rounded-3xl p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                    Change Portal Password
                  </h2>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400">
                    Ensure your account uses a secure password of at least 6 characters.
                  </p>
                </div>
              </div>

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
