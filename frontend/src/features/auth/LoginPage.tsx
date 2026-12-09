import { useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "@meraki/shared";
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
import { setSession } from "../../lib/auth";
import { trpc } from "../../lib/trpc";
import MerakiBrandLogo from "../../components/common/MerakiBrandLogo";

type AuthViewMode = "LOGIN" | "FORGOT_REQUEST" | "FORGOT_VERIFY";

interface LoginFieldProps {
  id: string;
  label: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  startContent?: ReactNode;
  endContent?: ReactNode;
  error?: string;
  maxLength?: number;
}

function LoginField({
  id,
  label,
  placeholder,
  type = "text",
  autoComplete,
  value,
  onChange,
  startContent,
  endContent,
  error,
  maxLength,
}: LoginFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading"
      >
        {label}
      </label>
      <div
        className={`flex items-center gap-3 rounded-xl h-11 px-4 border transition-colors shadow-2xs ${
          error
            ? "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800"
            : "bg-slate-100 hover:bg-slate-200/80 focus-within:bg-white dark:bg-zinc-800/90 dark:hover:bg-zinc-700/80 border-slate-200/80 dark:border-zinc-700/80 focus-within:border-meraki-teal"
        }`}
      >
        {startContent}
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          className="flex-1 min-w-0 bg-transparent text-sm font-medium text-meraki-text dark:text-zinc-100 placeholder:text-meraki-muted/60 dark:placeholder:text-zinc-500 focus:outline-none"
        />
        {endContent}
      </div>
      {error && <p className="text-[11px] font-medium text-rose-500">{error}</p>}
    </div>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<AuthViewMode>("LOGIN");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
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

  const openForgotFlow = () => {
    setAuthMode("FORGOT_REQUEST");
    setForgotPhone(phone.trim());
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
      const res = await trpc.auth.requestPasswordReset.mutate({ phone: cleanedPhone });
      if (res.delivery === "CONTACT_ADMIN") {
        setContactAdminMessage(res.message);
        toast.info(res.message);
      } else {
        setMaskedEmail(res.maskedEmail ?? null);
        setAuthMode("FORGOT_VERIFY");
        toast.success(res.message);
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
      await trpc.auth.resetPasswordWithOtp.mutate({
        phone: cleanedPhone,
        otp: cleanedOtp,
        newPassword: forgotNewPassword,
      });
      toast.success("Password reset successfully! Please sign in with your new password.");
      setPhone(cleanedPhone);
      setPassword("");
      returnToLogin();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to reset password.";
      toast.error(msg);
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedPhone = phone.trim();
    let hasError = false;

    if (trimmedPhone.length < 10) {
      setPhoneError("Please enter your 10-digit registered mobile number");
      hasError = true;
    } else if (trimmedPhone.length > 15) {
      setPhoneError("Mobile number is too long");
      hasError = true;
    } else {
      setPhoneError(undefined);
    }

    if (password.length < 4) {
      setPasswordError("Password must be at least 4 characters");
      hasError = true;
    } else {
      setPasswordError(undefined);
    }

    if (hasError) return;

    setIsSubmitting(true);
    try {
      const result = await trpc.auth.login.mutate({
        phone: trimmedPhone,
        password,
        rememberMe,
      });
      const loggedInUser = result.user as User;

      setSession(loggedInUser);
      toast.success(`Welcome back, ${loggedInUser.name}`);

      if (loggedInUser.role === "ADMIN" || loggedInUser.role === "TEACHER") {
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
        <div className="hidden sm:block absolute -top-36 -left-36 w-96 h-96 rounded-full bg-meraki-teal/15 dark:bg-teal-500/15 blur-[120px]" />
        <div className="hidden sm:block absolute -bottom-36 -right-36 w-96 h-96 rounded-full bg-purple-500/10 dark:bg-purple-900/15 blur-[120px]" />
        <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-teal-400/8 dark:bg-teal-500/10 blur-[140px]" />
      </div>

      {/* 3. Centered Mobile-First Glassmorphism Card */}
      <div className="w-full max-w-[410px] mx-auto relative z-10 my-auto">
        <div className="rounded-3xl bg-white/95 sm:bg-white/85 dark:bg-zinc-900/95 sm:dark:bg-zinc-900/85 backdrop-blur-md sm:backdrop-blur-2xl border border-white/70 dark:border-zinc-800 shadow-xl dark:shadow-2xl dark:shadow-teal-950/20 p-4 sm:p-6 space-y-3 sm:space-y-3.5">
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
              <form onSubmit={handleLoginSubmit} className="space-y-3.5 pt-1">
                <LoginField
                  id="login-phone"
                  label="Registered Mobile Number"
                  placeholder="Enter 10-digit mobile number"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(val) => {
                    setPhone(val);
                    if (phoneError) setPhoneError(undefined);
                  }}
                  startContent={<Smartphone className="w-4 h-4 text-meraki-muted shrink-0" />}
                  error={phoneError}
                  maxLength={10}
                />

                <LoginField
                  id="login-password"
                  label="Password"
                  placeholder="Enter your account password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(val) => {
                    setPassword(val);
                    if (passwordError) setPasswordError(undefined);
                  }}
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
                  error={passwordError}
                />

                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-meraki-teal focus:ring-meraki-teal accent-meraki-teal cursor-pointer"
                    />
                    <span className="text-xs font-medium text-meraki-muted dark:text-zinc-400">
                      Remember me
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={openForgotFlow}
                    className="text-xs font-semibold text-meraki-teal hover:underline dark:text-teal-300 cursor-pointer py-1"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-meraki-teal hover:bg-meraki-teal-hover disabled:opacity-70 text-white h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98] transition-all mt-1 cursor-pointer"
                >
                  <span>{isSubmitting ? "Signing in..." : "Sign In to Meraki"}</span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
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
                <LoginField
                  id="forgot-phone"
                  label="Registered Mobile Number"
                  placeholder="Enter 10-digit mobile number"
                  type="tel"
                  autoComplete="tel"
                  value={forgotPhone}
                  onChange={setForgotPhone}
                  startContent={<Smartphone className="w-4 h-4 text-meraki-muted shrink-0" />}
                  maxLength={10}
                />

                {contactAdminMessage && (
                  <div className="rounded-xl p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    {contactAdminMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isForgotSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-meraki-teal hover:bg-meraki-teal-hover disabled:opacity-70 text-white h-10 sm:h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>{isForgotSubmitting ? "Sending..." : "Send OTP"}</span>
                  {!isForgotSubmitting && <Mail className="w-4 h-4" />}
                </button>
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
                <LoginField
                  id="forgot-otp"
                  label="6-Digit OTP"
                  placeholder="Enter 6-digit OTP"
                  type="tel"
                  autoComplete="one-time-code"
                  value={forgotOtp}
                  onChange={setForgotOtp}
                  maxLength={6}
                />

                <LoginField
                  id="forgot-new-password"
                  label="New Password"
                  placeholder="Minimum 6 characters"
                  type={showForgotPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={forgotNewPassword}
                  onChange={setForgotNewPassword}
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

                <LoginField
                  id="forgot-confirm-password"
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  type={showForgotPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={forgotConfirmPassword}
                  onChange={setForgotConfirmPassword}
                  startContent={<Lock className="w-4 h-4 text-meraki-muted shrink-0" />}
                />

                <div className="flex flex-col-reverse sm:flex-row gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={returnToLogin}
                    className="w-full sm:w-auto px-4 h-10 sm:h-11 rounded-xl text-xs font-heading font-semibold text-meraki-muted hover:text-meraki-deep-teal hover:bg-slate-100 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isForgotSubmitting}
                    className="w-full inline-flex items-center justify-center bg-meraki-teal hover:bg-meraki-teal-hover disabled:opacity-70 text-white h-10 sm:h-11 rounded-xl text-sm font-heading font-extrabold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {isForgotSubmitting ? "Resetting..." : "Reset Password"}
                  </button>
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
