
import { createBrowserRouter, Navigate } from 'react-router-dom'
import SaanvikaLoginPage from '../features/auth/SaanvikaLoginPage'
import CollegeLoginPlaceholder from '../pages/CollegeLoginPlaceholder'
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
import SchoolDashboardLayout from '../layouts/SchoolDashboardLayout'
import SchoolDashboardPage from '../pages/SchoolDashboardPage'
import SchoolFeesPage from '../pages/SchoolFeesPage'
import FeeDetailsPage from '../pages/fees/FeeDetailsPage'
import CreateFeePage from '../pages/fees/CreateFeePage'
import FeesReportsPage from '../pages/fees/FeesReportsPage'
import FeeCategoriesPage from '../pages/fees/FeeCategoriesPage'
import MyFeesPage from '../pages/fees/MyFeesPage'
import InstitutionRequestsPage from '../pages/InstitutionRequestsPage'
import AuditLogPage from '../pages/AuditLogPage'
import StudentList from '../pages/students/StudentList'
import StudentDetailsPage from '../pages/students/StudentDetailsPage'
import StudentEditPage from '../pages/students/StudentEditPage'
import TransportPage from '../pages/TransportPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/register-institution',
    element: <InstitutionRegistrationPage />,
  },
  {
    path: '/login',
    element: <SaanvikaLoginPage />,
  },
  {
    path: '/college/login',
    element: <CollegeLoginPlaceholder />,
  },
  {
    path: '/privacy',
    element: <PrivacyPolicyPage />,
  },
  {
    path: '/terms',
    element: <TermsPage />,
  },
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

      // Student and parent fee portal
      {
        element: (
          <RoleProtectedRoute allowedRoles={['STUDENT', 'PARENT']} />
        ),
        children: [
          {
            path: '/my-fees',
            element: <MyFeesPage />,
          },
        ],
      },

      // Existing school administration routes
      {
        element: <SchoolDashboardLayout />,
        children: [
          {
            path: '/school/dashboard',
            element: <SchoolDashboardPage />,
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
            path: '/school/transport',
            element: <TransportPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
])
