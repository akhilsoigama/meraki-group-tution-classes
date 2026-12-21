import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { Outlet, useNavigate, useLocation, NavLink } from "react-router-dom";
import PageLoadingFallback from "../common/PageLoadingFallback";
import {
  HeroUIProvider,
  Button,
  Divider,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Avatar,
  User as HeroUser,
  Tooltip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/react";
import { ForwardIcon } from "@heroui/shared-icons";
import { HeroMenuIcon } from "../common/HeroIcons";
import {
  MonitorMobileIcon,
  TagUser,
  CalendarBoldIcon,
  ClockCircleLinearIcon,
  Activity,
  Flash,
  CopyDocumentBulkIcon,
  AddNoteBulkIcon,
  EditDocumentBulkIcon,
  NewFile,
  InfoFilledIcon,
  Notification,
  ShoppingCartBoldIcon,
  Scale,
  ChevronRightIcon,
  ChevronLeftIcon,
  SunFilledIcon,
  MoonFilledIcon,
  CloseIcon,
  User as SharedUserIcon,
  ShieldSecurityIcon,
  EllipsisIcon,
} from "@heroui/shared-icons";
import { getSession, clearSession } from "../../lib/auth";
import { api } from "../../lib/api";
import { getInitialTheme, applyTheme, Theme } from "../../lib/theme";
import { toast } from "sonner";
import MerakiBrandLogo from "../common/MerakiBrandLogo";
import { NotificationDropdown } from "./NotificationDropdown";

const withCurrentFill = (
  IconComp: React.ComponentType<any>
): React.ComponentType<any> => {
  const WrappedIcon = (props: any) => <IconComp fill="currentColor" {...props} />;
  return WrappedIcon;
};

const ActivityFilledIcon = withCurrentFill(Activity);
const NewFileFilledIcon = withCurrentFill(NewFile);
const NotificationFilledIcon = withCurrentFill(Notification);
const ProfileUserIcon = withCurrentFill(SharedUserIcon);
const InfoBadgeIcon = withCurrentFill(InfoFilledIcon);

export interface NavItem {
  label: string;
  mobileLabel?: string;
  path: string;
  icon: React.ComponentType<any>;
  exact?: boolean;
  badge?: string;
  badgeColor?: "primary" | "success" | "warning" | "default";
}

export interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    groupTitle: "Overview",
    items: [
      { label: "Dashboard", mobileLabel: "Home", path: "/admin", icon: MonitorMobileIcon, exact: true },
    ],
  },
  {
    groupTitle: "Academics",
    items: [
      { label: "Student Directory", mobileLabel: "Students", path: "/admin/students", icon: TagUser },
      { label: "Daily Attendance", mobileLabel: "Attend", path: "/admin/attendance", icon: CalendarBoldIcon },
      { label: "Timetable (Slots)", mobileLabel: "Schedule", path: "/admin/timetable", icon: ClockCircleLinearIcon },
      { label: "Daily Test Marks (C.T)", mobileLabel: "C.T Marks", path: "/admin/marks/daily", icon: ActivityFilledIcon },
      { label: "General Test Marks (G.T)", mobileLabel: "G.T Marks", path: "/admin/marks/grand", icon: Flash },
      { label: "Marksheets", mobileLabel: "Reports", path: "/admin/marksheets", icon: CopyDocumentBulkIcon },
    ],
  },
  {
    groupTitle: "Study Resources",
    items: [
      { label: "Worksheets (Class-Ch)", mobileLabel: "Sheets", path: "/admin/worksheets", icon: AddNoteBulkIcon },
      { label: "Revision Material", mobileLabel: "Revision", path: "/admin/revision", icon: EditDocumentBulkIcon },
      { label: "Test Papers", mobileLabel: "Papers", path: "/admin/test-papers", icon: NewFileFilledIcon },
    ],
  },
  {
    groupTitle: "Institute Ops",
    items: [
      { label: "Student Doubts", mobileLabel: "Doubts", path: "/admin/queries", icon: InfoBadgeIcon },
      { label: "Announcements", mobileLabel: "Notices", path: "/admin/announcements", icon: NotificationFilledIcon },
      { label: "Expenses", mobileLabel: "Expense", path: "/admin/expenses", icon: ShoppingCartBoldIcon },
      { label: "Fees Collection", mobileLabel: "Fees", path: "/admin/fees", icon: Scale },
    ],
  },
];

const STUDENT_NAV_GROUPS: NavGroup[] = [
  {
    groupTitle: "Overview",
    items: [
      { label: "My Dashboard", mobileLabel: "Home", path: "/student", icon: MonitorMobileIcon, exact: true },
    ],
  },
  {
    groupTitle: "My Schedule",
    items: [
      { label: "My Timetable", mobileLabel: "Schedule", path: "/student/timetable", icon: ClockCircleLinearIcon },
      { label: "Attendance Calendar", mobileLabel: "Attend", path: "/student/attendance", icon: CalendarBoldIcon },
    ],
  },
  {
    groupTitle: "Study Material",
    items: [
      { label: "Worksheets (Class-Ch)", mobileLabel: "Sheets", path: "/student/worksheets", icon: AddNoteBulkIcon },
      { label: "Revision Material", mobileLabel: "Revision", path: "/student/revision", icon: EditDocumentBulkIcon },
      { label: "Test Papers", mobileLabel: "Papers", path: "/student/test-papers", icon: NewFileFilledIcon },
    ],
  },
  {
    groupTitle: "Scores & Support",
    items: [
      { label: "Test Marks & Remarks", mobileLabel: "Marks", path: "/student/marks", icon: ActivityFilledIcon },
      { label: "Ask a Doubt", mobileLabel: "Doubts", path: "/student/queries", icon: InfoBadgeIcon },
      { label: "Announcements", mobileLabel: "Notices", path: "/student/announcements", icon: NotificationFilledIcon },
      { label: "Fee Receipts", mobileLabel: "Fees", path: "/student/fees", icon: Scale },
    ],
  },
];

const ADMIN_MOBILE_NAV: NavItem[] = [
  { label: "Dashboard", mobileLabel: "Home", path: "/admin", icon: MonitorMobileIcon, exact: true },
  { label: "Student Data", mobileLabel: "Students", path: "/admin/students", icon: TagUser },
  { label: "Timetable", mobileLabel: "Schedule", path: "/admin/timetable", icon: ClockCircleLinearIcon },
  { label: "C.T Marks", mobileLabel: "Marks", path: "/admin/marks/daily", icon: ActivityFilledIcon },
];

const STUDENT_MOBILE_NAV: NavItem[] = [
  { label: "Dashboard", mobileLabel: "Home", path: "/student", icon: MonitorMobileIcon, exact: true },
  { label: "Timetable", mobileLabel: "Schedule", path: "/student/timetable", icon: ClockCircleLinearIcon },
  { label: "Worksheets", mobileLabel: "Sheets", path: "/student/worksheets", icon: AddNoteBulkIcon },
  { label: "Marks", mobileLabel: "Marks", path: "/student/marks", icon: ActivityFilledIcon },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = getSession();
  const isAdmin = user?.role === "ADMIN";
  const effectiveUserName = isAdmin ? (user?.name && user.name !== "Akhil Soigama" ? user.name : "Institute Admin") : (user?.name || "Student");
  const effectivePhotoUrl = isAdmin && user?.name === "Akhil Soigama" ? undefined : (user?.photoUrl || undefined);
  const effectivePhone = isAdmin ? (user?.phone && user.phone !== "9823423424" ? user.phone : "9999999999") : user?.phone;

  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const {
    isOpen: isLogoutOpen,
    onOpen: openLogoutModal,
    onOpenChange: onLogoutOpenChange,
  } = useDisclosure();

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  const toggleTheme = useCallback(() => {
    const nextTheme: Theme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    applyTheme(nextTheme);
  }, [theme]);

  const handleLogout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch {
      clearSession();
    }
    toast.info("Signed out successfully");
    navigate("/login", { replace: true });
  }, [navigate]);

  const currentGroups = isAdmin ? ADMIN_NAV_GROUPS : STUDENT_NAV_GROUPS;
  const flatCurrentNav = useMemo(
    () => currentGroups.flatMap((g) => g.items),
    [currentGroups]
  );

  // Dedicated 4 Primary Destinations for Mobile Bottom Dock
  const mobilePrimaryNav = isAdmin ? ADMIN_MOBILE_NAV : STUDENT_MOBILE_NAV;

  // Active navigation title for breadcrumbs
  const currentTitle = useMemo(() => {
    const activeNavItem = flatCurrentNav.find((item) =>
      item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
    );
    return activeNavItem ? activeNavItem.label : "Dashboard";
  }, [flatCurrentNav, location.pathname]);

  return (
    <HeroUIProvider disableAnimation>
      <div className="min-h-screen bg-meraki-bg dark:bg-zinc-950 text-meraki-text dark:text-zinc-100 flex antialiased">
        {/* ======================================================== */}
        {/* 1. DESKTOP SIDEBAR (Mounted only on md+ viewports)       */}
        {/* ======================================================== */}
        {isDesktop && (
        <aside
          className={`hidden md:flex flex-col fixed left-0 top-0 bottom-0 h-screen bg-meraki-surface dark:bg-zinc-900 border-r border-slate-200/80 dark:border-zinc-800 z-40 transition-all duration-300 ease-in-out shrink-0 justify-between ${sidebarCollapsed ? "w-[72px] px-2.5 py-4" : "w-[260px] p-3.5"
            }`}
        >
          <div className="flex flex-col gap-3.5 overflow-hidden">
            {/* Meraki Brand Header */}
            <div
              className={`cursor-pointer select-none transition-transform active:scale-95 ${sidebarCollapsed ? "flex justify-center" : "px-2 pt-1"
                }`}
              onClick={() => navigate(isAdmin ? "/admin" : "/student")}
            >
              <MerakiBrandLogo collapsed={sidebarCollapsed} />
            </div>

            <Divider className="opacity-50 my-0.5" />

            {/* Grouped Navigation Links */}
            <nav className="space-y-4 overflow-y-auto max-h-[calc(100vh-165px)] pr-1 scrollbar-none">
              {currentGroups.map((group, groupIdx) => (
                <div key={groupIdx} className="space-y-1">
                  {!sidebarCollapsed ? (
                    <p className="px-3 text-[10.5px] uppercase font-bold tracking-wider text-meraki-muted dark:text-zinc-500 mb-1.5 select-none font-heading">
                      {group.groupTitle}
                    </p>
                  ) : (
                    <div className="h-2" />
                  )}

                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isItemActive = item.exact
                      ? location.pathname === item.path
                      : location.pathname.startsWith(item.path);

                    const linkContent = (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.exact}
                        className={({ isActive }) =>
                          `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all duration-150 relative ${isActive
                            ? "bg-meraki-teal/10 text-meraki-teal font-bold dark:bg-teal-950/60 dark:text-teal-300 shadow-2xs"
                            : "text-meraki-muted dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 font-medium"
                          } ${sidebarCollapsed ? "justify-center px-0 py-2.5" : ""}`
                        }
                      >
                        {/* Active Left Indicator Bar */}
                        {isItemActive && !sidebarCollapsed && (
                          <span className="w-1 h-4 rounded-full bg-meraki-teal dark:bg-teal-400 absolute left-0" />
                        )}

                        <Icon
                          className={`w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-105 ${isItemActive
                            ? "text-meraki-teal dark:text-teal-400"
                            : "text-meraki-muted dark:text-zinc-400 group-hover:text-meraki-deep-teal dark:group-hover:text-white"
                            }`}
                        />

                        {!sidebarCollapsed && (
                          <>
                            <span className="flex-1 truncate text-left">{item.label}</span>
                            {item.badge && (
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono shrink-0 ${item.badgeColor === "warning"
                                  ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                                  : item.badgeColor === "success"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                    : "bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300"
                                  }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    );

                    return sidebarCollapsed ? (
                      <Tooltip key={item.path} content={item.label} placement="right">
                        {linkContent}
                      </Tooltip>
                    ) : (
                      <div key={item.path}>{linkContent}</div>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>

          {/* Sidebar Footer: Collapse Toggle */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800">
            <Button
              fullWidth={!sidebarCollapsed}
              isIconOnly={sidebarCollapsed}
              radius="lg"
              variant="light"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 justify-start h-9 text-xs font-heading font-semibold"
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <ChevronRightIcon className="w-4 h-4 mx-auto" />
              ) : (
                <div className="flex items-center gap-2.5">
                  <ChevronLeftIcon className="w-4 h-4 text-meraki-muted" />
                  <span>Collapse Sidebar</span>
                </div>
              )}
            </Button>
          </div>
        </aside>
        )}

        <div
          className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out ${sidebarCollapsed ? "md:ml-[72px]" : "md:ml-[260px]"
            }`}
        >
          {/* ======================================================== */}
          {/* 2. TOP APPLICATION NAVBAR (Desktop & Mobile Header)      */}
          {/* ======================================================== */}
          <header className="sticky top-0 z-30 w-full flex items-center justify-between px-4 sm:px-6 bg-meraki-surface dark:bg-zinc-900 md:bg-meraki-surface/95 md:dark:bg-zinc-900/95 md:backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800 h-14 sm:h-16 shadow-2xs">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <Button
                isIconOnly
                radius="lg"
                variant="flat"
                size="sm"
                className="md:hidden bg-meraki-teal/10 hover:bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:hover:bg-teal-950/80 dark:text-teal-300 border border-meraki-teal/20 dark:border-teal-800/50 shrink-0 w-9 h-9 rounded-xl shadow-2xs transition-all active:scale-95"
                onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
                aria-label="Open Navigation Drawer"
              >
                {mobileDrawerOpen ? <CloseIcon className="w-4 h-4" /> : <HeroMenuIcon className="w-4.5 h-4.5" />}
              </Button>

              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                <span className="px-2.5 py-0.5 rounded-full bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/70 dark:text-teal-400 font-bold text-[11px] font-heading hidden sm:inline-block shrink-0">
                  {isAdmin ? "Meraki Admin" : `Class ${user?.className || "9th"} (${user?.batch || "Batch A"})`}
                </span>
                <ChevronRightIcon className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-600 hidden sm:inline shrink-0" />
                <p className="font-extrabold text-meraki-deep-teal dark:text-white text-sm sm:text-base tracking-tight truncate font-heading">
                  {currentTitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
              <div>
                <NotificationDropdown isAdmin={isAdmin} />
              </div>

              <div>
                <Button
                  isIconOnly
                  radius="full"
                  variant="light"
                  size="sm"
                  onClick={toggleTheme}
                  aria-label="Toggle Light/Dark Theme"
                  className="text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-300 w-9 h-9"
                  title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                  {theme === "light" ? (
                    <MoonFilledIcon className="w-4.5 h-4.5 text-meraki-deep-teal dark:text-zinc-200" />
                  ) : (
                    <SunFilledIcon className="w-4.5 h-4.5 text-amber-400" />
                  )}
                </Button>
              </div>

              <div>
                <Dropdown
                  placement="bottom-end"
                  classNames={{
                    content: "p-1.5 min-w-[240px] rounded-2xl bg-white dark:bg-zinc-900 shadow-xl border border-slate-200/80 dark:border-zinc-800",
                  }}
                >
                  <DropdownTrigger>
                    <button
                      className="flex items-center gap-2 focus:outline-none rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      aria-label="User Profile Menu"
                    >
                      <Avatar
                        isBordered
                        color="primary"
                        size="sm"
                        src={effectivePhotoUrl}
                        name={effectiveUserName ? effectiveUserName.charAt(0).toUpperCase() : "M"}
                        classNames={{
                          base: "w-8 h-8 text-xs font-bold bg-meraki-teal/15 text-meraki-teal ring-meraki-teal/30",
                          name: "font-heading font-bold text-xs text-meraki-teal",
                        }}
                      />
                      <div className="hidden lg:flex flex-col text-left">
                        <span className="text-xs font-bold text-meraki-deep-teal dark:text-white leading-tight truncate max-w-[120px] font-heading">
                          {effectiveUserName}
                        </span>
                        <span className="text-[10px] text-meraki-muted dark:text-zinc-400 leading-tight font-mono">
                          {user?.role === "ADMIN"
                            ? "Administrator"
                            : user?.role === "TEACHER"
                              ? "Teacher"
                              : `Student (${user?.batch || "Batch A"})`}
                        </span>
                      </div>
                    </button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Profile actions"
                    variant="flat"
                    className="p-1"
                    itemClasses={{
                      base: "rounded-xl py-2 px-3 data-[hover=true]:bg-slate-100 dark:data-[hover=true]:bg-zinc-800 transition-colors",
                    }}
                  >
                    <DropdownItem key="profile_info" className="h-14 gap-2 cursor-default opacity-100" textValue="Signed in">
                      <HeroUser
                        name={effectiveUserName}
                        description={effectivePhone ? `+91 ${effectivePhone}` : (isAdmin ? "Administrator" : "Student")}
                        avatarProps={{
                          size: "sm",
                          isBordered: true,
                          color: "primary",
                          src: effectivePhotoUrl,
                          name: effectiveUserName ? effectiveUserName.charAt(0).toUpperCase() : "M",
                          className: "w-7 h-7 text-[10px] font-bold bg-meraki-teal/15 text-meraki-teal",
                        }}
                        classNames={{
                          name: "font-bold text-xs text-meraki-deep-teal dark:text-white truncate font-heading",
                          description: "text-[11px] text-meraki-muted dark:text-zinc-400 truncate font-mono",
                        }}
                      />
                    </DropdownItem>

                    <DropdownItem
                      key="my_profile"
                      startContent={<ProfileUserIcon className="w-4 h-4 text-meraki-teal" />}
                      onClick={() => navigate(isAdmin ? "/admin/profile" : "/student/profile")}
                    >
                      My Profile &amp; Settings
                    </DropdownItem>

                    <DropdownItem
                      key="home"
                      startContent={<MonitorMobileIcon className="w-4 h-4 text-meraki-teal" />}
                      onClick={() => navigate(isAdmin ? "/admin" : "/student")}
                    >
                      {isAdmin ? "Meraki Admin Portal" : "Student Dashboard"}
                    </DropdownItem>

                    <DropdownItem
                      key="role_badge"
                      startContent={<ShieldSecurityIcon className="w-4 h-4 text-meraki-muted" />}
                      className="cursor-default"
                    >
                      Role: <span className="font-bold text-meraki-teal uppercase text-[11px] ml-1">{user?.role}</span>
                    </DropdownItem>

                    <DropdownItem
                      key="logout"
                      color="danger"
                      className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      startContent={<ForwardIcon className="w-4 h-4" />}
                      onClick={openLogoutModal}
                    >
                      Sign Out
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>
            </div>
          </header>

          {/* Dynamic Route Content (Safe Area Padding pb-28 on mobile for bottom dock) */}
          <main className="flex-1 p-3.5 sm:p-6 md:p-8 pb-28 md:pb-8 max-w-7xl w-full mx-auto overflow-x-hidden">
            <Suspense fallback={<PageLoadingFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </div>

        {/* ======================================================== */}
        {/* 3. MOBILE NAVIGATION (Meraki Touch-Friendly Bottom Dock) */}
        {/* ======================================================== */}

        {/* Fixed Bottom Navigation Bar (4 Primary Items + More Drawer Trigger) */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-meraki-surface dark:bg-zinc-900 border-t border-slate-200/80 dark:border-zinc-800 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-none">
          <nav className="flex items-center justify-around px-2 max-w-md mx-auto">
            {mobilePrimaryNav.map((item) => {
              const Icon = item.icon;
              const isItemActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.exact}
                  className="flex-1 flex flex-col items-center justify-center py-1 transition-all group min-h-[48px] active:scale-95"
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all ${isItemActive
                      ? "text-meraki-teal bg-meraki-teal/15 dark:bg-teal-950/70 dark:text-teal-300 shadow-2xs"
                      : "text-meraki-muted group-hover:text-meraki-deep-teal dark:text-zinc-400 dark:group-hover:text-white"
                      }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <span
                    className={`text-[10px] tracking-tight mt-1 leading-none ${isItemActive
                      ? "font-extrabold text-meraki-teal dark:text-teal-300 font-heading"
                      : "font-medium text-meraki-muted dark:text-zinc-400 font-heading"
                      }`}
                  >
                    {item.mobileLabel || item.label}
                  </span>
                </NavLink>
              );
            })}

            {/* 5th Navigation Destination: "More" Drawer Trigger */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="flex-1 flex flex-col items-center justify-center py-1 transition-all group min-h-[48px] active:scale-95 cursor-pointer"
              aria-label="Open More Menu"
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${mobileDrawerOpen
                  ? "text-meraki-teal bg-meraki-teal/15 dark:bg-teal-950/70 shadow-2xs"
                  : "text-meraki-muted group-hover:text-meraki-deep-teal dark:text-zinc-400"
                  }`}
              >
                <EllipsisIcon className="w-5 h-5 shrink-0" />
              </div>
              <span
                className={`text-[10px] tracking-tight mt-1 leading-none ${mobileDrawerOpen
                  ? "font-extrabold text-meraki-teal dark:text-teal-300 font-heading"
                  : "font-medium text-meraki-muted dark:text-zinc-400 font-heading"
                  }`}
              >
                More
              </span>
            </button>
          </nav>
        </div>

        {/* Mobile Slide-Over Navigation Drawer */}
        {mobileDrawerOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex justify-start animate-in fade-in duration-200">
            <div className="w-[292px] max-w-[84%] bg-meraki-surface dark:bg-zinc-900 h-full flex flex-col shadow-2xl border-r border-slate-200/80 dark:border-zinc-800 rounded-r-3xl overflow-hidden">
              {/* Pinned Drawer Header + Compact User Card */}
              <div className="shrink-0 p-4 pb-3 border-b border-slate-100 dark:border-zinc-800/80 bg-gradient-to-b from-slate-50/90 to-white dark:from-zinc-900 dark:to-zinc-900 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0 pr-1">
                    <MerakiBrandLogo size="sm" />
                  </div>
                  <Button
                    isIconOnly
                    size="sm"
                    radius="full"
                    variant="flat"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close drawer"
                    className="w-8 h-8 min-w-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white shrink-0 cursor-pointer"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    navigate(isAdmin ? "/admin/profile" : "/student/profile");
                  }}
                  className="w-full flex items-center gap-2.5 p-2 rounded-2xl bg-slate-100/80 hover:bg-slate-100 dark:bg-zinc-800/70 dark:hover:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700/60 transition-colors cursor-pointer text-left"
                >
                  <Avatar
                    size="sm"
                    src={effectivePhotoUrl}
                    name={effectiveUserName ? effectiveUserName.charAt(0).toUpperCase() : "M"}
                    classNames={{
                      base: "w-8 h-8 text-xs font-bold bg-meraki-teal/15 text-meraki-teal shrink-0",
                      name: "font-heading font-bold text-xs text-meraki-teal",
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-meraki-deep-teal dark:text-white truncate font-heading">
                      {effectiveUserName}
                    </p>
                    <p className="text-[10.5px] font-mono text-meraki-muted dark:text-zinc-400 truncate">
                      {isAdmin ? "Administrator" : `${user?.className || "Class"} • ${user?.batch || "Batch"}`}
                    </p>
                  </div>
                  <ChevronRightIcon className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
                </button>
              </div>

              {/* Scrollable Grouped Navigation Links */}
              <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-4">
                {currentGroups.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-1">
                    <p className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 dark:text-zinc-500 px-2.5 pb-0.5 font-heading">
                      {group.groupTitle}
                    </p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.exact}
                          onClick={() => setMobileDrawerOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-all ${isActive
                              ? "bg-meraki-teal/10 text-meraki-teal font-bold dark:bg-teal-950/60 dark:text-teal-300 border border-meraki-teal/20 dark:border-teal-800/40 shadow-2xs"
                              : "text-slate-600 dark:text-zinc-300 font-medium hover:bg-slate-100/80 dark:hover:bg-zinc-800/70"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span
                                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isActive
                                  ? "bg-meraki-teal text-white shadow-2xs"
                                  : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                                  }`}
                              >
                                <Icon className="w-4 h-4 shrink-0" />
                              </span>
                              <span className="flex-1 truncate text-left font-heading">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold font-mono bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950 dark:text-purple-300">
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                ))}
              </nav>

              {/* Pinned Drawer Footer Actions */}
              <div className="shrink-0 p-3.5 pb-[calc(env(safe-area-inset-bottom)+0.875rem)] border-t border-slate-100 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-900/95 flex items-center gap-2">
                <Button
                  isIconOnly
                  size="sm"
                  variant="flat"
                  onPress={toggleTheme}
                  aria-label="Toggle Theme"
                  className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 text-meraki-deep-teal dark:text-amber-400 shrink-0 shadow-2xs cursor-pointer"
                  title={theme === "light" ? "Dark Mode" : "Light Mode"}
                >
                  {theme === "light" ? (
                    <MoonFilledIcon className="w-4 h-4" />
                  ) : (
                    <SunFilledIcon className="w-4 h-4" />
                  )}
                </Button>

                <Button
                  fullWidth
                  variant="flat"
                  color="danger"
                  size="sm"
                  className="flex-1 justify-center text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/60 h-10 px-3 rounded-xl font-heading border border-rose-200/60 dark:border-rose-900/50 cursor-pointer"
                  startContent={<ForwardIcon className="w-4 h-4" />}
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    openLogoutModal();
                  }}
                >
                  Sign Out
                </Button>
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileDrawerOpen(false)} />
          </div>
        )}

        {/* ======================================================== */}
        {/* 4. HERO UI LOGOUT CONFIRMATION MODAL                     */}
        {/* ======================================================== */}
        {isLogoutOpen && (
          <Modal
            isOpen={isLogoutOpen}
            onOpenChange={onLogoutOpenChange}
            placement="center"
            size="sm"
            backdrop="blur"
            classNames={{
              base: "rounded-2xl border-none bg-meraki-surface dark:bg-zinc-900 mx-3 my-auto shadow-xl",
              header: "pb-3",
              footer: "pt-3",
            }}
          >
            <ModalContent>
              {(onClose) => (
                <>
                  <ModalHeader className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center shrink-0">
                      <ForwardIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
                        Confirm Sign Out
                      </h3>
                      <p className="text-xs text-meraki-muted dark:text-zinc-400 font-normal mt-0.5">
                        End your active session
                      </p>
                    </div>
                  </ModalHeader>
                  <ModalBody className="py-4 space-y-2">
                    <p className="text-xs sm:text-sm text-meraki-deep-teal dark:text-zinc-200 leading-relaxed">
                      Are you sure you want to sign out of{" "}
                      <span className="font-bold text-meraki-deep-teal dark:text-white">
                        {user?.name || "your account"}
                      </span>
                      ?
                    </p>
                    <p className="text-xs text-meraki-muted dark:text-zinc-400">
                      You will need to sign in again with your credentials to access the portal.
                    </p>
                  </ModalBody>
                  <ModalFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 w-full">
                    <Button
                      fullWidth
                      variant="flat"
                      onPress={onClose}
                      className="sm:w-auto h-10 rounded-xl text-xs font-semibold border-none"
                    >
                      Cancel
                    </Button>
                    <Button
                      fullWidth
                      color="danger"
                      onPress={() => {
                        onClose();
                        handleLogout();
                      }}
                      className="sm:w-auto h-10 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white text-xs font-heading border-none shadow-xs cursor-pointer"
                      startContent={<ForwardIcon className="w-3.5 h-3.5" />}
                    >
                      Sign Out
                    </Button>
                  </ModalFooter>
                </>
              )}
            </ModalContent>
          </Modal>
        )}
      </div>
    </HeroUIProvider>
  );
}
