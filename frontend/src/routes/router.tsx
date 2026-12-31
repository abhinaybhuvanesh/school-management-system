
import { createBrowserRouter, Navigate } from 'react-router-dom'


import SchoolLoginPage from '../features/auth/SchoolLoginPage'
import AdminLoginPage from '../features/auth/AdminLoginPage'

import DashboardPage from '../pages/DashboardPage'
import LandingPage from '../pages/LandingPage'
import InstitutionRegistrationPage from '../pages/InstitutionRegistrationPage'
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage'
import TermsPage from '../pages/TermsPage'

import ProtectedRoute from './ProtectedRoute'
import RoleProtectedRoute from './RoleProtectedRoute'

import OrganizationsPage from '../pages/OrganizationsPage'
import BranchesPage from '../pages/BranchesPage'
import UsersRolesPage from '../pages/UsersRolesPage'
import ReportsPage from '../pages/ReportsPage'
import SettingsPage from '../pages/SettingsPage'
import InstitutionRequestsPage from '../pages/InstitutionRequestsPage'
import AuditLogPage from '../pages/AuditLogPage'

import SchoolDashboardLayout from '../layouts/SchoolDashboardLayout'
import SchoolFeesPage from '../pages/SchoolFeesPage'
import FeeDetailsPage from '../pages/fees/FeeDetailsPage'
import CreateFeePage from '../pages/fees/CreateFeePage'
import FeesReportsPage from '../pages/fees/FeesReportsPage'
import FeeCategoriesPage from '../pages/fees/FeeCategoriesPage'
import MyFeesPage from '../pages/fees/MyFeesPage'

import StudentList from '../pages/students/StudentList'
import StudentDetailsPage from '../pages/students/StudentDetailsPage'
import StudentEditPage from '../pages/students/StudentEditPage'
import TeacherList from '../pages/TeacherList'

import TransportPage from '../pages/TransportPage'
import LibraryPage from '../pages/LibraryPage'
import BranchAdminDashboard from '../pages/BranchAdminDashboard'
import NoticesPage from '../pages/NoticesPage'
import ActivitiesPage from '../pages/ActivitiesPage'
import ExaminationsPage from '../pages/ExaminationsPage'
import TimetablePage from '../pages/TimetablePage'
import SchoolReportsPage from '../pages/SchoolReportsPage'
import AttendancePage from '../pages/AttendancePage'

import AcademicsDashboardPage from '../pages/academics/AcademicsDashboardPage'
import AcademicYearsPage from '../pages/academics/academic-years/AcademicYearsPage'
import AcademicYearForm from '../pages/academics/academic-years/AcademicYearForm'

import { OrganizationProvider } from '../features/organizations/OrganizationContext'

export const router = createBrowserRouter([
  // Public pages
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/register-institution',
    element: <InstitutionRegistrationPage />,
  },

  // Separate login pages
  {
    path: '/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/school/login',
    element: <SchoolLoginPage />,
  },

  // Public information pages
  {
    path: '/privacy',
    element: <PrivacyPolicyPage />,
  },
  {
    path: '/terms',
    element: <TermsPage />,
  },

  // Protected application pages
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
      {
        path: '/organizations',
        element: <OrganizationsPage />,
      },
      {
        path: '/institution-requests',
        element: <InstitutionRequestsPage />,
      },
      {
        path: '/branches',
        element: <BranchesPage />,
      },
      {
        path: '/users',
        element: <UsersRolesPage />,
      },
      {
        path: '/reports',
        element: <ReportsPage />,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
      },
      {
        path: '/audit-log',
        element: <AuditLogPage />,
      },

      // Student and parent pages
      {
        element: <RoleProtectedRoute allowedRoles={['STUDENT', 'PARENT']} />,
        children: [
          {
            path: '/my-fees',
            element: <MyFeesPage />,
          },
        ],
      },

      // School dashboard and institution modules
      {
        element: (
          <OrganizationProvider>
            <SchoolDashboardLayout />
          </OrganizationProvider>
        ),
        children: [
          {
            path: '/school/dashboard',
            element: <BranchAdminDashboard />,
          },
          {
            path: '/school/fees',
            element: <SchoolFeesPage />,
          },
          {
            path: '/school/fees/create',
            element: <CreateFeePage />,
          },
          {
            path: '/school/fees/reports',
            element: <FeesReportsPage />,
          },
          {
            path: '/school/fees/categories',
            element: <FeeCategoriesPage />,
          },
          {
            path: '/school/fees/:id',
            element: <FeeDetailsPage />,
          },
          {
            path: '/school/teachers',
            element: <TeacherList />,
          },
          {
            path: '/school/students',
            element: <StudentList />,
          },
          {
            path: '/school/students/:id',
            element: <StudentDetailsPage />,
          },
          {
            path: '/school/students/:id/edit',
            element: <StudentEditPage />,
          },
          {
            path: '/school/attendance',
            element: <AttendancePage />,
          },
          {
            path: '/school/examinations',
            element: <ExaminationsPage />,
          },
          {
            path: '/school/timetable',
            element: <TimetablePage />,
          },
          {
            path: '/school/reports',
            element: <SchoolReportsPage />,
          },
          {
            path: '/school/transport',
            element: <TransportPage />,
          },
          {
            path: '/school/library',
            element: <LibraryPage />,
          },
          {
            path: '/school/notices',
            element: <NoticesPage />,
          },
          {
            path: '/school/activities',
            element: <ActivitiesPage />,
          },
          {
            path: '/school/academics',
            element: <AcademicsDashboardPage />,
          },
          {
            path: '/school/academics/academic-years',
            element: <AcademicYearsPage />,
          },
          {
            path: '/school/academics/academic-years/create',
            element: <AcademicYearForm />,
          },
          {
            path: '/school/academics/academic-years/:id/edit',
            element: <AcademicYearForm />,
          },
        ],
      },
    ],
  },

  // Fallback
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
])
