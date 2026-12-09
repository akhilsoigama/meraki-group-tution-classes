import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import RoleGuard from "./components/guards/RoleGuard";
import PageLoadingFallback from "./components/common/PageLoadingFallback";
import { getSession, setSession } from "./lib/auth";
import { trpc } from "./lib/trpc";
import type { User } from "@meraki/shared";

import LoginPage from "./features/auth/LoginPage";

const AppLayout = lazy(() => import("./components/layout/AppLayout"));

// Admin Feature Pages (Lazy Loaded for Fast Initial Bundle)
const AdminDashboard = lazy(() => import("./features/admin/dashboard/AdminDashboard"));
const StudentsDirectoryPage = lazy(() => import("./features/admin/students/StudentsDirectoryPage"));
const AttendanceManagerPage = lazy(() => import("./features/admin/attendance/AttendanceManagerPage"));
const TimetableGridPage = lazy(() => import("./features/admin/timetable/TimetableGridPage"));
const DailyTestMarksPage = lazy(() => import("./features/admin/marks/DailyTestMarksPage"));
const GrandTestMarksPage = lazy(() => import("./features/admin/marks/GrandTestMarksPage"));
const StudentMarksheetPage = lazy(() => import("./features/admin/marksheets/StudentMarksheetPage"));
const WorksheetsManagerPage = lazy(() => import("./features/admin/worksheets/WorksheetsManagerPage"));
const RevisionNotesPage = lazy(() => import("./features/admin/revision/RevisionNotesPage"));
const TestPapersPage = lazy(() => import("./features/admin/test-papers/TestPapersPage"));
const StudentQueriesPage = lazy(() => import("./features/admin/queries/StudentQueriesPage"));
const AnnouncementsPage = lazy(() => import("./features/admin/announcements/AnnouncementsPage"));
const ExpensesManagerPage = lazy(() => import("./features/admin/expenses/ExpensesManagerPage"));
const FeesCollectionPage = lazy(() => import("./features/admin/fees/FeesCollectionPage"));
const AdminProfilePage = lazy(() => import("./features/admin/profile/AdminProfilePage"));

// Student Feature Pages (Lazy Loaded)
const StudentDashboard = lazy(() => import("./features/student/dashboard/StudentDashboard"));
const StudentTimetablePage = lazy(() => import("./features/student/timetable/StudentTimetablePage"));
const StudentWorksheetsPage = lazy(() => import("./features/student/worksheets/StudentWorksheetsPage"));
const StudentRevisionPage = lazy(() => import("./features/student/revision/StudentRevisionPage"));
const StudentTestPapersPage = lazy(() => import("./features/student/test-papers/StudentTestPapersPage"));
const StudentMarksPage = lazy(() => import("./features/student/marks/StudentMarksPage"));
const StudentQuerySubmitPage = lazy(() => import("./features/student/queries/StudentQuerySubmitPage"));
const StudentAnnouncementsPage = lazy(() => import("./features/student/announcements/StudentAnnouncementsPage"));
const StudentFeesPage = lazy(() => import("./features/student/fees/StudentFeesPage"));
const StudentAttendancePage = lazy(() => import("./features/student/attendance/StudentAttendancePage"));
const StudentProfilePage = lazy(() => import("./features/student/profile/StudentProfilePage"));

function getHomePath(role?: string) {
  return role === "ADMIN" || role === "TEACHER" ? "/admin" : "/student";
}

function RootRedirect() {
  const { isAuthenticated, user } = getSession();
  if (isAuthenticated && user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

function PublicLoginRoute() {
  const { isAuthenticated, user } = getSession();
  if (isAuthenticated && user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }
  return <LoginPage />;
}

export default function App() {
  useEffect(() => {
    const { isAuthenticated, user } = getSession();
    if (!isAuthenticated) return;

    // Preload active dashboard in parallel with AppLayout to eliminate lazy waterfall
    if (user?.role === "ADMIN" || user?.role === "TEACHER") {
      void import("./features/admin/dashboard/AdminDashboard");
    } else if (user?.role === "STUDENT") {
      void import("./features/student/dashboard/StudentDashboard");
    }

    const timer = window.setTimeout(() => {
      void trpc.auth.me
        .query()
        .then((res) => {
          if (res?.user) {
            setSession(res.user as User);
          }
        })
        .catch(() => {
          // 401 is handled centrally by tRPC fetch wrapper (clearSession + redirect)
        });
    }, 800);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          {/* Smart Root & Public Login Route (keeps signed-in users logged in on app reopen) */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<PublicLoginRoute />} />

          {/* Protected Admin Routes (ADMIN & TEACHER) */}
          <Route
            path="/admin"
            element={
              <RoleGuard allowedRoles={["ADMIN", "TEACHER"]}>
                <AppLayout />
              </RoleGuard>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<StudentsDirectoryPage />} />
            <Route path="attendance" element={<AttendanceManagerPage />} />
            <Route path="timetable" element={<TimetableGridPage />} />
            <Route path="marks/daily" element={<DailyTestMarksPage />} />
            <Route path="marks/grand" element={<GrandTestMarksPage />} />
            <Route path="marksheets" element={<StudentMarksheetPage />} />
            <Route path="worksheets" element={<WorksheetsManagerPage />} />
            <Route path="revision" element={<RevisionNotesPage />} />
            <Route path="test-papers" element={<TestPapersPage />} />
            <Route path="queries" element={<StudentQueriesPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="expenses" element={<ExpensesManagerPage />} />
            <Route path="fees" element={<FeesCollectionPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          <Route path="/teacher/*" element={<Navigate to="/admin" replace />} />

          <Route
            path="/student"
            element={
              <RoleGuard allowedRoles={["STUDENT"]}>
                <AppLayout />
              </RoleGuard>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="timetable" element={<StudentTimetablePage />} />
            <Route path="worksheets" element={<StudentWorksheetsPage />} />
            <Route path="revision" element={<StudentRevisionPage />} />
            <Route path="test-papers" element={<StudentTestPapersPage />} />
            <Route path="marks" element={<StudentMarksPage />} />
            <Route path="queries" element={<StudentQuerySubmitPage />} />
            <Route path="announcements" element={<StudentAnnouncementsPage />} />
            <Route path="fees" element={<StudentFeesPage />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>

          {/* Default fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
