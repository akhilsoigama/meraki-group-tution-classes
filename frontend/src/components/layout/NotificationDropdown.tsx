import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
  Chip,
  Divider,
} from "@heroui/react";
import {
  HeroBellIcon as Bell,
  HeroCheckDoubleIcon as CheckCheck,
  HeroScaleIcon as CreditCard,
  HeroReceiptIcon as Receipt,
  HeroHelpCircleIcon as HelpCircle,
  HeroCalendarIcon as Calendar,
  HeroSparklesIcon as Sparkles,
  HeroAlertCircleIcon as AlertCircle,
  HeroInfoIcon as Info,
  HeroChevronRightIcon as ChevronRight,
  HeroCheckIcon as Check,
  HeroCheckCircleIcon as CheckCircle2,
  HeroCloseCircleIcon as XCircle,
  HeroClockIcon as Clock,
} from "../common/HeroIcons";
import { useQueriesQuery } from "../../features/admin/queries/queries.queries";
import { useFeesQuery } from "../../features/admin/fees/fees.queries";
import { useExpensesQuery } from "../../features/admin/expenses/expenses.queries";
import { useStudentAnnouncementsQuery } from "../../features/student/announcements/announcements.queries";
import { useStudentFeesQuery } from "../../features/student/fees/fees.queries";
import { useStudentAttendanceQuery } from "../../features/student/attendance/attendance.queries";
import { StudentFeeReceipt } from "../../features/student/fees/fees.api";
import { getSession } from "../../lib/auth";
import { AnnouncementItem } from "../../features/admin/announcements/announcements.types";
import { FeeRecord } from "@meraki/shared";
import { ExpenseItem } from "../../features/admin/expenses/expenses.api";
import { AdminQueryItem } from "../../features/admin/queries/queries.types";

interface NotificationDropdownProps {
  isAdmin?: boolean;
}

interface UnifiedNotification {
  id: string;
  category: "DOUBT" | "FEE" | "EXPENSE" | "ANNOUNCEMENT" | "ATTENDANCE";
  title: string;
  subtitle?: string;
  message?: string;
  dateStr?: string;
  route: string;
  badge: string;
  badgeClass: string;
  iconBgClass: string;
  icon: React.ComponentType<any>;
}

const STORAGE_KEY = "meraki_read_notifications_v2";

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ isAdmin = false }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notificationsReady, setNotificationsReady] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Defer notification background queries until idle so initial page render stays responsive on mobile
  useEffect(() => {
    if (isOpen) {
      setNotificationsReady(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setNotificationsReady(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // 1. Admin Queries: Doubts, Fees collections, Salary/Expenses (Only executed if user is Admin)
  const queriesQuery = useQueriesQuery({ enabled: Boolean(isAdmin) && notificationsReady });
  const feesQuery = useFeesQuery(undefined, {
    enabled: Boolean(isAdmin) && notificationsReady,
    refetchInterval: isAdmin && notificationsReady ? 30000 : false,
  });
  const expensesQuery = useExpensesQuery(undefined, { enabled: Boolean(isAdmin) && notificationsReady });

  // 2. Student Queries: Announcements, Daily Fee Due Reminders & Same-Day Attendance Alerts
  const { user: sessionUser } = getSession();
  const studentAnnouncementsQuery = useStudentAnnouncementsQuery({ enabled: !isAdmin && notificationsReady });
  const studentFeesQuery = useStudentFeesQuery(
    !isAdmin && notificationsReady && sessionUser?.id ? Number(sessionUser.id) : undefined
  );
  const studentAttendanceQuery = useStudentAttendanceQuery(
    !isAdmin && notificationsReady && sessionUser?.id ? Number(sessionUser.id) : undefined
  );

  const refreshNotifications = useCallback(() => {
    if (isAdmin) {
      void queriesQuery.refetch();
      void feesQuery.refetch();
      void expensesQuery.refetch();
    } else if (sessionUser?.id) {
      void studentAnnouncementsQuery.refetch();
      void studentFeesQuery.refetch();
      void studentAttendanceQuery.refetch();
    }
  }, [
    isAdmin,
    sessionUser?.id,
    queriesQuery,
    feesQuery,
    expensesQuery,
    studentAnnouncementsQuery,
    studentFeesQuery,
    studentAttendanceQuery,
  ]);

  // Refresh notifications when app/PWA comes back to foreground or dropdown opens
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        refreshNotifications();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refreshNotifications]);

  useEffect(() => {
    if (isOpen) {
      refreshNotifications();
    }
  }, [isOpen, refreshNotifications]);

  // Compile Unified Notifications List
  const notifications: UnifiedNotification[] = useMemo(() => {
    if (isAdmin) {
      const list: UnifiedNotification[] = [];

      // A) Student Doubt Messages (Prioritize PENDING doubts)
      const doubts = (queriesQuery.data as AdminQueryItem[]) || [];
      doubts.forEach((q) => {
        const isPending = q.status === "PENDING";
        list.push({
          id: `doubt-${q.id}`,
          category: "DOUBT",
          title: `Doubt: ${q.studentName || "Student"}${q.rollNo ? ` (Roll ${q.rollNo})` : ""}`,
          subtitle: `${q.subject}${q.className ? ` • Class ${q.className}` : ""}`,
          message: q.question,
          dateStr: q.createdAt || q.submittedAt,
          route: "/admin/queries",
          badge: isPending ? "Pending Doubt" : "Doubt Solved",
          badgeClass: isPending
            ? "text-purple-600 dark:text-purple-400 bg-purple-500/10"
            : "text-zinc-500 dark:text-zinc-400 bg-zinc-500/10",
          iconBgClass: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          icon: HelpCircle,
        });
      });

      // B) Fee Submissions (prioritize most recently paid installments)
      const fees = (feesQuery.data as FeeRecord[]) || [];
      const paidFees = fees
        .filter((f) => f.status === "PAID")
        .sort((a, b) => {
          const dateA = a.paymentDate ? new Date(a.paymentDate).getTime() : 0;
          const dateB = b.paymentDate ? new Date(b.paymentDate).getTime() : 0;
          return dateB !== dateA ? dateB - dateA : Number(b.id) - Number(a.id);
        });
      paidFees.slice(0, 8).forEach((f) => {
        list.push({
          id: `fee-${f.id}`,
          category: "FEE",
          title: `Fee Paid: ₹${Number(f.amountPaid || f.amountDue || 0).toLocaleString("en-IN")}`,
          subtitle: `${f.studentName || "Student"}${f.rollNo ? ` (Roll ${f.rollNo})` : ""}${f.batch ? ` • ${f.batch}` : ""}`,
          message: `Fee paid for ${f.month} via ${f.paymentMode || "UPI"}${f.transactionId ? ` • Ref: ${f.transactionId}` : ""}`,
          dateStr: f.paymentDate || f.dueDate || undefined,
          route: "/admin/fees",
          badge: "Fee Paid",
          badgeClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
          iconBgClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          icon: CreditCard,
        });
      });

      // C) Salary & Expense Submissions
      const expenses = (expensesQuery.data as ExpenseItem[]) || [];
      expenses.slice(0, 8).forEach((exp) => {
        const isSalary = exp.category?.toUpperCase() === "SALARY" || exp.title?.toLowerCase().includes("salary");
        list.push({
          id: `expense-${exp.id}`,
          category: "EXPENSE",
          title: `${isSalary ? "Staff Salary" : exp.category || "Expense"}: ₹${exp.amount}`,
          subtitle: exp.title || exp.vendorName || "Institute Operation",
          message: `Payment recorded via ${exp.paymentMode || "UPI/Cash"}`,
          dateStr: exp.expenseDate || exp.date,
          route: "/admin/expenses",
          badge: isSalary ? "Salary Payment" : "Expense Submission",
          badgeClass: isSalary
            ? "text-blue-600 dark:text-blue-400 bg-blue-500/10"
            : "text-amber-600 dark:text-amber-400 bg-amber-500/10",
          iconBgClass: isSalary
            ? "bg-blue-500/15 text-blue-600 dark:text-blue-400"
            : "bg-amber-500/15 text-amber-600 dark:text-amber-400",
          icon: Receipt,
        });
      });

      // Sort notifications by date descending
      return list.sort((a, b) => {
        const timeA = a.dateStr ? new Date(a.dateStr).getTime() : 0;
        const timeB = b.dateStr ? new Date(b.dateStr).getTime() : 0;
        return timeB - timeA;
      });
    } else {
      const list: UnifiedNotification[] = [];

      const todayStamp = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());

      // Same-day attendance alerts (shown only on the day attendance is recorded)
      const attendanceLogs = studentAttendanceQuery.data?.logs || [];
      attendanceLogs
        .filter((log: any) => String(log.date || "").split("T")[0] === todayStamp)
        .forEach((log: any) => {
          const st = String(log.status || "PRESENT").toUpperCase();
          const isAbsent = st === "ABSENT";
          const isLate = st === "LATE";

          list.push({
            id: `attendance-${todayStamp}-${st}`,
            category: "ATTENDANCE",
            title: isAbsent
              ? "Marked Absent Today"
              : isLate
                ? "Marked Late Today"
                : "Marked Present Today",
            subtitle: [log.batch || studentAttendanceQuery.data?.currentBatch, log.slot]
              .filter(Boolean)
              .join(" • "),
            message: log.topicCovered
              ? `Topic: ${log.topicCovered}`
              : log.remark || "Today's class attendance has been recorded.",
            dateStr: new Date().toISOString(),
            route: "/student/attendance",
            badge: isAbsent ? "Absent Today" : isLate ? "Late Today" : "Present Today",
            badgeClass: isAbsent
              ? "text-rose-600 dark:text-rose-400 bg-rose-500/10"
              : isLate
                ? "text-amber-600 dark:text-amber-400 bg-amber-500/10"
                : "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
            iconBgClass: isAbsent
              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
              : isLate
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
            icon: isAbsent ? XCircle : isLate ? Clock : CheckCircle2,
          });
        });

      // Daily refreshing fee due reminders (3 days before due date up to 2 days after due date)
      const studentFees = (studentFeesQuery.data as StudentFeeReceipt[]) || [];

      studentFees
        .filter((f) => {
          if (f.status !== "PENDING") return false;
          if (typeof f.daysRemaining === "number") {
            return f.daysRemaining <= 3 && f.daysRemaining >= -2;
          }
          return Boolean(f.isReminderDue);
        })
        .forEach((f) => {
          const remaining = Math.max(Number(f.amountDue || f.amount || 0) - Number(f.amountPaid || 0), 0);
          const d = typeof f.daysRemaining === "number" ? f.daysRemaining : 0;
          const urgency =
            d < 0
              ? `Overdue by ${Math.abs(d)} day(s)`
              : d === 0
                ? "Due Today"
                : `Due in ${d} day(s)`;

          list.push({
            id: `fee-due-${f.id}-${todayStamp}`,
            category: "FEE",
            title: `Fee Due Reminder: ₹${remaining.toLocaleString("en-IN")}`,
            subtitle: `${f.month} • ${urgency}`,
            message:
              d < 0
                ? "Due date has passed. Please clear your pending fee soon."
                : "Please pay before due date to stop daily reminders.",
            dateStr: new Date().toISOString(),
            route: "/student/fees",
            badge: d <= 0 ? "Urgent Due" : "3-Day Reminder",
            badgeClass:
              d <= 0
                ? "text-rose-600 dark:text-rose-400 bg-rose-500/10"
                : "text-amber-600 dark:text-amber-400 bg-amber-500/10",
            iconBgClass:
              d <= 0
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "bg-amber-500/15 text-amber-600 dark:text-amber-400",
            icon: CreditCard,
          });
        });

      // Student: Announcements broadcasted by institute
      const announcements = (studentAnnouncementsQuery.data as AnnouncementItem[]) || [];
      announcements.forEach((a) => {
        const isExam = a.type === "EXAM_ALERT";
        const isHoliday = a.type === "HOLIDAY";
        const isEvent = a.type === "CELEBRATION";

        list.push({
          id: `announcement-${a.id}`,
          category: "ANNOUNCEMENT",
          title: a.title,
          subtitle: "Meraki Institute Notice",
          message: a.message,
          dateStr: a.createdAt || a.date,
          route: "/student/announcements",
          badge: isExam ? "Exam Alert" : isHoliday ? "Holiday" : isEvent ? "Celebration" : "Notice",
          badgeClass: isExam
            ? "text-rose-600 dark:text-rose-400 bg-rose-500/10"
            : isHoliday
            ? "text-amber-600 dark:text-amber-400 bg-amber-500/10"
            : isEvent
            ? "text-purple-600 dark:text-purple-400 bg-purple-500/10"
            : "text-meraki-teal bg-meraki-teal/10",
          iconBgClass: isExam
            ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
            : isHoliday
            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            : isEvent
            ? "bg-purple-500/15 text-purple-600 dark:text-purple-400"
            : "bg-meraki-teal/15 text-meraki-teal",
          icon: isExam ? AlertCircle : isHoliday ? Calendar : isEvent ? Sparkles : Info,
        });
      });

      return list;
    }
  }, [
    isAdmin,
    queriesQuery.data,
    feesQuery.data,
    expensesQuery.data,
    studentAnnouncementsQuery.data,
    studentFeesQuery.data,
    studentAttendanceQuery.data,
  ]);

  // Compute unread count
  const unreadList = useMemo(() => {
    return notifications.filter((n) => !readIds.includes(n.id));
  }, [notifications, readIds]);

  const unreadCount = unreadList.length;

  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      const updated = [...readIds, id];
      setReadIds(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // safely ignore
      }
    }
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(allIds);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allIds));
    } catch {
      // safely ignore
    }
  };

  const handleItemClick = (item: UnifiedNotification) => {
    markAsRead(item.id);
    setIsOpen(false);
    navigate(item.route);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Recent";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Popover
      isOpen={isOpen}
      onOpenChange={(open) => setIsOpen(open)}
      placement="bottom-end"
      offset={12}
      classNames={{
        content: "p-0 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-2xl overflow-hidden",
      }}
    >
      <PopoverTrigger>
        <button
          type="button"
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-full flex items-center justify-center text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus:outline-none"
        >
          <Bell className="w-4.5 h-4.5 text-meraki-deep-teal dark:text-zinc-200 transition-transform hover:rotate-12" />
          {unreadCount > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 px-1.5 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-black font-mono text-white bg-rose-500 rounded-full ring-2 ring-white dark:ring-zinc-900 shadow-xs animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-700 ring-2 ring-white dark:ring-zinc-900" />
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-[360px] max-w-[calc(100vw-32px)]">
        <div className="w-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50/70 dark:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-meraki-deep-teal dark:text-white font-heading">
                {isAdmin ? "Admin Notifications" : "Notifications"}
              </span>
              {unreadCount > 0 ? (
                <Chip
                  size="sm"
                  color="danger"
                  variant="flat"
                  className="text-[10px] font-mono font-bold h-5 px-1.5"
                >
                  {unreadCount} new
                </Chip>
              ) : (
                <Chip
                  size="sm"
                  color="default"
                  variant="flat"
                  className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 h-5 px-1.5"
                >
                  Caught up
                </Chip>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[11px] font-bold text-meraki-teal hover:underline flex items-center gap-1 font-heading cursor-pointer"
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
          </div>

          {/* List of Recent Notifications */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/60 no-scrollbar">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center mb-2.5">
                  <Check size={22} />
                </div>
                <p className="font-bold text-xs text-meraki-deep-teal dark:text-white font-heading">
                  All caught up!
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {isAdmin
                    ? "No pending student doubts, fees, or salary notifications."
                    : "No notices or announcements at the moment."}
                </p>
              </div>
            ) : (
              notifications.slice(0, 8).map((item) => {
                const isUnread = !readIds.includes(item.id);
                const Icon = item.icon;

                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800/60 ${
                      isUnread
                        ? "bg-meraki-teal/[0.03] dark:bg-teal-950/20"
                        : "opacity-85 hover:opacity-100"
                    }`}
                  >
                    {/* Category Icon */}
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.iconBgClass}`}
                    >
                      <Icon size={15} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span
                          className={`text-xs truncate font-heading ${
                            isUnread
                              ? "font-extrabold text-meraki-deep-teal dark:text-white"
                              : "font-semibold text-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                          {formatDate(item.dateStr)}
                        </span>
                      </div>

                      {item.subtitle && (
                        <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                          {item.subtitle}
                        </p>
                      )}

                      {item.message && (
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed mt-0.5">
                          {item.message}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-1.5">
                        <span
                          className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider font-heading ${item.badgeClass}`}
                        >
                          {item.badge}
                        </span>

                        {isUnread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-meraki-teal dark:bg-teal-400" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Divider className="opacity-60" />

          {/* Footer Quick Links */}
          <div className="p-2 bg-slate-50/50 dark:bg-zinc-900 grid grid-cols-2 gap-1.5">
            {isAdmin ? (
              <>
                <Button
                  size="sm"
                  variant="flat"
                  onPress={() => {
                    setIsOpen(false);
                    navigate("/admin/queries");
                  }}
                  startContent={<HelpCircle size={13} className="text-purple-600" />}
                  className="h-8 text-[11px] font-bold font-heading text-meraki-deep-teal dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs hover:bg-slate-50"
                >
                  Doubts Portal
                </Button>
                <Button
                  size="sm"
                  variant="flat"
                  onPress={() => {
                    setIsOpen(false);
                    navigate("/admin/fees");
                  }}
                  startContent={<CreditCard size={13} className="text-emerald-600" />}
                  className="h-8 text-[11px] font-bold font-heading text-meraki-deep-teal dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs hover:bg-slate-50"
                >
                  Fees & Expenses
                </Button>
              </>
            ) : (
              <Button
                fullWidth
                size="sm"
                variant="flat"
                onPress={() => {
                  setIsOpen(false);
                  navigate("/student/announcements");
                }}
                endContent={<ChevronRight size={14} className="text-meraki-teal" />}
                className="col-span-2 h-8 text-xs font-bold font-heading text-meraki-deep-teal dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs"
              >
                View All Notices
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationDropdown;
