import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Checkbox } from "@heroui/react";
import {
  MonitorMobileIcon,
  LockFilledIcon,
  EyeFilledIcon,
  EyeSlashFilledIcon,
  ArrowRightIcon,
  ShieldSecurityIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import { setSession } from "../../lib/auth";
import { api } from "../../lib/api";
import { Role } from "@meraki/shared";
import {
  CommonInput,
  CommonButton,
  MerakiBrandLogo,
} from "../../components/common";

const loginSchema = z.object({
  phone: z
    .string()
    .min(10, "Please enter your 10-digit registered mobile number")
    .max(15, "Mobile number is too long"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const isDev = import.meta.env.DEV;
  const [selectedRole, setSelectedRole] = useState<Role>("ADMIN");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: isDev ? "9999999999" : "",
      password: isDev ? "Teacher@123" : "",
    },
  });

  const handleRoleTab = (role: Role, studentClass?: string) => {
    setSelectedRole(role);
    if (!isDev) return;
    if (role === "ADMIN" || role === "TEACHER") {
      setValue("phone", "9999999999");
      setValue("password", "Teacher@123");
    } else if (studentClass === "10th") {
      setValue("phone", "7777777777");
      setValue("password", "Student@123");
    } else if (studentClass === "12th") {
      setValue("phone", "6666666666");
      setValue("password", "Student@123");
    } else {
      setValue("phone", "8888888888");
      setValue("password", "Student@123");
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const result = await api.auth.login(data);

      setSession(result.token, result.user);
      toast.success(`Welcome back, ${result.user.name}`);

      if (result.user.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/student", { replace: true });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Login failed. Please verify your mobile number and password.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 sm:p-6 bg-slate-100/90 dark:bg-zinc-950 text-meraki-text font-body overflow-hidden antialiased">
      {/* 1. Subtle Architectural Dot Grid Pattern for Depth & Refraction */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] dark:opacity-[0.055]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* 2. Atmospheric Ambient Glow Orbs for Glass Refraction */}
      <div className="absolute -top-36 -left-36 w-96 h-96 rounded-full bg-meraki-teal/15 dark:bg-teal-500/15 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-36 -right-36 w-96 h-96 rounded-full bg-purple-500/10 dark:bg-purple-900/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-teal-400/8 dark:bg-teal-500/10 blur-[140px] pointer-events-none" />

      {/* 3. Centered Modern Glassmorphism Card */}
      <div
        className="w-full max-w-sm sm:max-w-md mx-auto relative z-10 animate-page-enter my-auto"
        style={{ maxWidth: "410px", width: "100%" }}
      >
        <div className="rounded-3xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl border border-white/70 dark:border-zinc-800 shadow-xl dark:shadow-2xl dark:shadow-teal-950/20 p-5 sm:p-7 space-y-4">
          {/* Brand Logo & Header */}
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-2 rounded-2xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-md border border-slate-200/60 dark:border-zinc-700/60 shadow-2xs">
              <MerakiBrandLogo size="md" />
            </div>
            <div className="space-y-0.5 pt-0.5">
              <h1 className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white tracking-tight font-heading">
                Welcome back
              </h1>
              <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-xs">
                Sign in to access your portal, class schedules, and academic records.
              </p>
            </div>
          </div>

          {/* Segmented Role Selector */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-200/60 dark:bg-zinc-800/60 backdrop-blur-sm border border-slate-200/60 dark:border-zinc-700/60">
              <button
                type="button"
                onClick={() => handleRoleTab("ADMIN")}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all font-heading cursor-pointer ${
                  selectedRole === "ADMIN" || selectedRole === "TEACHER"
                    ? "bg-white dark:bg-zinc-800 text-meraki-teal dark:text-teal-300 shadow-xs"
                    : "text-meraki-muted dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white"
                }`}
              >
                Admin (Faculty)
              </button>
              <button
                type="button"
                onClick={() => handleRoleTab("STUDENT", "9th")}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all font-heading cursor-pointer ${
                  selectedRole === "STUDENT"
                    ? "bg-white dark:bg-zinc-800 text-meraki-teal dark:text-teal-300 shadow-xs"
                    : "text-meraki-muted dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white"
                }`}
              >
                Student / Parent
              </button>
            </div>

            {/* Student Class Presets for Quick Access (Development Only) */}
            {isDev && selectedRole === "STUDENT" && (
              <div className="flex gap-1.5 p-1 bg-slate-100/70 dark:bg-zinc-800/40 rounded-xl justify-between border border-slate-200/50 dark:border-zinc-700/40">
                <button
                  type="button"
                  onClick={() => handleRoleTab("STUDENT", "9th")}
                  className="flex-1 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-zinc-800 text-meraki-teal dark:text-teal-300 shadow-2xs hover:opacity-90 transition-all font-heading cursor-pointer"
                >
                  9th (Batch A)
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleTab("STUDENT", "10th")}
                  className="flex-1 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-zinc-800 text-meraki-teal dark:text-teal-300 shadow-2xs hover:opacity-90 transition-all font-heading cursor-pointer"
                >
                  10th (Batch A)
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleTab("STUDENT", "12th")}
                  className="flex-1 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-zinc-800 text-meraki-teal dark:text-teal-300 shadow-2xs hover:opacity-90 transition-all font-heading cursor-pointer"
                >
                  12th (Batch B)
                </button>
              </div>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
            {/* Mobile Number Input */}
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <CommonInput
                  label="Registered Mobile Number"
                  placeholder="Enter 10-digit mobile number"
                  value={field.value}
                  onChange={field.onChange}
                  startContent={<MonitorMobileIcon className="w-4 h-4 text-meraki-muted shrink-0" />}
                  error={errors.phone?.message}
                  maxLength={10}
                />
              )}
            />

            {/* Password Input */}
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <CommonInput
                  label="Password"
                  placeholder="Enter your account password"
                  type={showPassword ? "text" : "password"}
                  value={field.value}
                  onChange={field.onChange}
                  startContent={<LockFilledIcon className="w-4 h-4 text-meraki-muted shrink-0" />}
                  endContent={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="focus:outline-none text-meraki-muted hover:text-meraki-deep-teal dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeSlashFilledIcon className="w-4 h-4" />
                      ) : (
                        <EyeFilledIcon className="w-4 h-4" />
                      )}
                    </button>
                  }
                  error={errors.password?.message}
                />
              )}
            />

            {/* Actions: Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-0.5">
              <Checkbox
                size="sm"
                isSelected={rememberMe}
                onValueChange={setRememberMe}
                classNames={{
                  label: "text-xs font-medium text-meraki-muted dark:text-zinc-400 select-none",
                }}
              >
                Remember me
              </Checkbox>

              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Password reset request received. Please contact Meraki faculty or admin directly."
                  )
                }
                className="text-xs font-semibold text-meraki-teal hover:underline dark:text-teal-300 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {/* Primary Sign In Button */}
            <CommonButton
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              isLoading={isSubmitting}
              endContent={!isSubmitting && <ArrowRightIcon className="w-4 h-4" />}
              className="h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98] mt-1"
            >
              Sign In to Meraki
            </CommonButton>
          </form>

          {/* Institutional Trust Footnote */}
          <div className="pt-2.5 border-t border-slate-200/60 dark:border-zinc-800/80 flex items-center justify-center gap-1.5 text-[11px] text-meraki-muted dark:text-zinc-500 font-medium">
            <span>Meraki Group Tuition Classes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
