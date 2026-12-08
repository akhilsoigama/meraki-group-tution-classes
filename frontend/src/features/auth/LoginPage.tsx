import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Checkbox } from "@heroui/react";
import {
  HeroPhoneIcon as Smartphone,
  HeroLockIcon as Lock,
  HeroEyeIcon as Eye,
  HeroEyeOffIcon as EyeOff,
  HeroArrowRightIcon as ArrowRight,
  HeroKeyIcon as KeyRound,
  HeroMailIcon as Mail,
  HeroArrowLeftIcon as ArrowLeft,
} from "../../components/common/HeroIcons";
import { toast } from "sonner";
import { setSession, getSession } from "../../lib/auth";
import { api } from "../../lib/api";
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
type AuthViewMode = "LOGIN" | "FORGOT_REQUEST" | "FORGOT_VERIFY";

export default function LoginPage() {
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<AuthViewMode>("LOGIN");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState<string | null>(null);
  const [contactAdminMessage, setContactAdminMessage] = useState<string | null>(null);
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const openForgotFlow = () => {
    setAuthMode("FORGOT_REQUEST");
    setForgotPhone(getValues("phone")?.trim() || "");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setShowForgotPassword(false);
    setMaskedEmail(null);
    setContactAdminMessage(null);
  };

  const returnToLogin = () => {
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setContactAdminMessage(null);
    setAuthMode("LOGIN");
  };

  const handleRequestReset = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = forgotPhone.trim();
    if (cleanedPhone.length < 10) {
      toast.error("Please enter your 10-digit registered mobile number");
      return;
    }

    setIsForgotSubmitting(true);
    setContactAdminMessage(null);
    try {
      const res = await api.auth.requestPasswordReset(cleanedPhone);
      if (res.data.delivery === "CONTACT_ADMIN") {
        setContactAdminMessage(res.data.message);
        toast.info(res.data.message);
      } else {
        setMaskedEmail(res.data.maskedEmail ?? null);
        setAuthMode("FORGOT_VERIFY");
        toast.success(res.data.message);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to send OTP right now. Please try again.";
      toast.error(msg);
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = forgotPhone.trim();
    const cleanedOtp = forgotOtp.trim();

    if (!/^\d{6}$/.test(cleanedOtp)) {
      toast.error("Please enter the 6-digit OTP sent to your email");
      return;
    }
    if (forgotNewPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsForgotSubmitting(true);
    try {
      await api.auth.resetPasswordWithOtp({
        phone: cleanedPhone,
        otp: cleanedOtp,
        newPassword: forgotNewPassword,
      });
      toast.success("Password reset successfully! Please sign in with your new password.");
      setValue("phone", cleanedPhone);
      setValue("password", "");
      returnToLogin();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to reset password.";
      toast.error(msg);
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const result = await api.auth.login({ ...data, rememberMe });

      setSession(result.token, result.user);
      toast.success(`Welcome back, ${result.user.name}`);

      if (result.user.role === "ADMIN" || result.user.role === "STUDENT") {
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
    <div className="min-h-[100dvh] w-full relative flex flex-col px-3.5 py-4 sm:p-6 bg-slate-100/90 dark:bg-zinc-950 text-meraki-text font-body overflow-x-hidden antialiased">
      {/* 1 & 2. Isolated Backdrop (Dot Grid + Glow Orbs) — clipped so it never adds page scroll */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.055]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -top-36 -left-36 w-96 h-96 rounded-full bg-meraki-teal/15 dark:bg-teal-500/15 blur-[120px]" />
        <div className="absolute -bottom-36 -right-36 w-96 h-96 rounded-full bg-purple-500/10 dark:bg-purple-900/15 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-teal-400/8 dark:bg-teal-500/10 blur-[140px]" />
      </div>

      {/* 3. Centered Mobile-First Glassmorphism Card */}
      <div
        className="w-full max-w-[410px] mx-auto relative z-10 animate-page-enter my-auto"
      >
        <div className="rounded-3xl bg-white/85 dark:bg-zinc-900/85 backdrop-blur-2xl border border-white/70 dark:border-zinc-800 shadow-xl dark:shadow-2xl dark:shadow-teal-950/20 p-4 sm:p-6 space-y-3 sm:space-y-3.5">
          {authMode === "LOGIN" ? (
            <>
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

              {/* Login Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <CommonInput
                      label="Registered Mobile Number"
                      placeholder="Enter 10-digit mobile number"
                      type="tel"
                      autoComplete="tel"
                      value={field.value}
                      onChange={field.onChange}
                      startContent={<Smartphone className="w-4 h-4 text-meraki-muted shrink-0" />}
                      error={errors.phone?.message}
                      maxLength={10}
                    />
                  )}
                />

                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <CommonInput
                      label="Password"
                      placeholder="Enter your account password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={field.value}
                      onChange={field.onChange}
                      startContent={<Lock className="w-4 h-4 text-meraki-muted shrink-0" />}
                      endContent={
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="focus:outline-none text-meraki-muted hover:text-meraki-deep-teal dark:hover:text-white transition-colors cursor-pointer p-1"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      }
                      error={errors.password?.message}
                    />
                  )}
                />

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
                    onClick={openForgotFlow}
                    className="text-xs font-semibold text-meraki-teal hover:underline dark:text-teal-300 cursor-pointer py-1"
                  >
                    Forgot password?
                  </button>
                </div>

                <CommonButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  size="lg"
                  isLoading={isSubmitting}
                  endContent={!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  className="h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98] mt-1"
                >
                  Sign In to Meraki
                </CommonButton>
              </form>
            </>
          ) : authMode === "FORGOT_REQUEST" ? (
            <>
              {/* Mobile-First Step 1: Request OTP */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={returnToLogin}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer py-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Sign In</span>
                </button>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300">
                  Step 1 of 2
                </span>
              </div>

              <div className="flex flex-col items-center text-center space-y-1.5">
                <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <h1 className="text-lg sm:text-xl font-black text-meraki-deep-teal dark:text-white tracking-tight font-heading">
                    Reset Password
                  </h1>
                  <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-xs leading-relaxed">
                    Enter your registered 10-digit mobile number. We will send a 6-digit OTP to your linked email address.
                  </p>
                </div>
              </div>

              <form onSubmit={handleRequestReset} className="space-y-3">
                <CommonInput
                  label="Registered Mobile Number"
                  placeholder="Enter 10-digit mobile number"
                  type="tel"
                  autoComplete="tel"
                  value={forgotPhone}
                  onValueChange={setForgotPhone}
                  startContent={<Smartphone className="w-4 h-4 text-meraki-muted shrink-0" />}
                  maxLength={10}
                />

                {contactAdminMessage && (
                  <div className="rounded-xl p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    {contactAdminMessage}
                  </div>
                )}

                <CommonButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  size="lg"
                  isLoading={isForgotSubmitting}
                  endContent={!isForgotSubmitting && <Mail className="w-4 h-4" />}
                  className="h-10 sm:h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98]"
                >
                  Send OTP
                </CommonButton>
              </form>
            </>
          ) : (
            <>
              {/* Mobile-First Step 2: Verify OTP & New Password */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setAuthMode("FORGOT_REQUEST")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer py-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Change Number</span>
                </button>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300">
                  Step 2 of 2
                </span>
              </div>

              <div className="space-y-0.5 text-center">
                <h1 className="text-lg sm:text-xl font-black text-meraki-deep-teal dark:text-white tracking-tight font-heading">
                  Verify OTP &amp; Reset
                </h1>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  Set a strong password of at least 6 characters.
                </p>
              </div>

              <div className="rounded-xl p-2.5 bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/60 text-xs text-teal-800 dark:text-teal-200 flex items-start gap-2 leading-snug">
                <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  OTP sent to{" "}
                  <strong className="font-mono break-all">
                    {maskedEmail || "your registered email"}
                  </strong>{" "}
                  (valid for 10 min).
                </span>
              </div>

              <form onSubmit={handleConfirmReset} className="space-y-2.5 sm:space-y-3">
                <CommonInput
                  label="6-Digit OTP"
                  placeholder="Enter 6-digit OTP"
                  type="tel"
                  autoComplete="one-time-code"
                  value={forgotOtp}
                  onValueChange={setForgotOtp}
                  maxLength={6}
                />

                <CommonInput
                  label="New Password"
                  placeholder="Minimum 6 characters"
                  type={showForgotPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={forgotNewPassword}
                  onValueChange={setForgotNewPassword}
                  startContent={<Lock className="w-4 h-4 text-meraki-muted shrink-0" />}
                  endContent={
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(!showForgotPassword)}
                      aria-label={showForgotPassword ? "Hide password" : "Show password"}
                      className="focus:outline-none text-meraki-muted hover:text-meraki-deep-teal dark:hover:text-white transition-colors cursor-pointer p-1"
                    >
                      {showForgotPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  }
                />

                <CommonInput
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  type={showForgotPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={forgotConfirmPassword}
                  onValueChange={setForgotConfirmPassword}
                  startContent={<Lock className="w-4 h-4 text-meraki-muted shrink-0" />}
                />

                <div className="flex flex-col-reverse sm:flex-row gap-2 pt-0.5">
                  <CommonButton
                    type="button"
                    variant="light"
                    onClick={returnToLogin}
                    className="w-full sm:w-auto h-10 sm:h-11 rounded-xl"
                  >
                    Cancel
                  </CommonButton>
                  <CommonButton
                    type="submit"
                    variant="primary"
                    fullWidth
                    size="lg"
                    isLoading={isForgotSubmitting}
                    className="h-10 sm:h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98]"
                  >
                    Reset Password
                  </CommonButton>
                </div>
              </form>
            </>
          )}

          {/* Institutional Trust Footnote */}
          <div className="pt-2.5 border-t border-slate-200/60 dark:border-zinc-800/80 flex items-center justify-center gap-1.5 text-[11px] text-meraki-muted dark:text-zinc-500 font-medium">
            <span>Meraki Group Tuition Classes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
