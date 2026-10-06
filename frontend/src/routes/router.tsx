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

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <SaanvikaLoginPage /> },
  { path: '/college/login', element: <CollegeLoginPlaceholder /> },
  { path: '/privacy', element: <PrivacyPolicyPage /> },
  { path: '/terms', element: <TermsPage /> },
  { path: '/users', element: <UsersRolesPage /> },
  

  {
    element: <ProtectedRoute />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/organizations', element: <OrganizationsPage /> },
      { path: '/branches', element: <BranchesPage /> },
      { path: '/reports', element: <ReportsPage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },

  { path: '*', element: <Navigate to="/login" replace /> },
])