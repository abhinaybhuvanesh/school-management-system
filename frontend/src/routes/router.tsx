import { createBrowserRouter, Navigate } from 'react-router-dom'
import SaanvikaLoginPage from '../features/auth/SaanvikaLoginPage'
import CollegeLoginPlaceholder from '../pages/CollegeLoginPlaceholder'
import DashboardPage from '../pages/DashboardPage'
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage'
import TermsPage from '../pages/TermsPage'
import ProtectedRoute from './ProtectedRoute'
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

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },

  // Saanvika platform login
  { path: '/login', element: <SaanvikaLoginPage /> },

  // School login
  { path: '/college/login', element: <CollegeLoginPlaceholder /> },

  // Legal
  { path: '/privacy', element: <PrivacyPolicyPage /> },
  { path: '/terms', element: <TermsPage /> },

  // Saanvika Admin
  { path: '/users', element: <UsersRolesPage /> },

  {
    element: <ProtectedRoute />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/organizations', element: <OrganizationsPage /> },
      { path: '/branches', element: <BranchesPage /> },
      { path: '/reports', element: <ReportsPage /> },
      { path: '/settings', element: <SettingsPage /> },

      // School Management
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
            path: '/school/fees/:id',
            element: <FeeDetailsPage />,
          },
          {
            path: '/school/fees/create',
            element: <CreateFeePage />,
          },
          {
            path: '/school/fees/reports',
            element: <FeesReportsPage />,
          },
        ],
      },
    ],
  },

  { path: '*', element: <Navigate to="/login" replace /> },
])