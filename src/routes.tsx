import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

// Auth pages
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import AdminPolicyManagement from './pages/admin/AdminPolicyManagement';
import SystemSettings from './pages/admin/SystemSettings';
import AdminNotifications from './pages/admin/AdminNotifications';
import InstitutionManagement from './pages/admin/InstitutionManagement';
import AdminReports from './pages/admin/AdminReports';

// Institution pages
import InstitutionDashboard from './pages/institution/InstitutionDashboard';
import InstitutionPolicyManagement from './pages/institution/InstitutionPolicyManagement';
import AIRecommendations from './pages/institution/AIRecommendations';
import ResourceMonitoring from './pages/institution/ResourceMonitoring';
import InstitutionNotifications from './pages/institution/InstitutionNotifications';
import StudentManagement from './pages/institution/StudentManagement';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import ResourceLibrary from './pages/student/ResourceLibrary';
import StudentNotifications from './pages/student/StudentNotifications';
import StudentProgress from './pages/student/StudentProgress';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  // Redirect root to login
  {
    name: 'Root',
    path: '/',
    element: <Navigate to="/login" replace />,
    visible: false,
  },
  // Auth routes
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
    visible: false,
  },
  {
    name: 'Sign Up',
    path: '/signup',
    element: <SignUpPage />,
    visible: false,
  },
  {
    name: 'Forgot Password',
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
    visible: false,
  },
  // Admin routes
  {
    name: 'Admin Dashboard',
    path: '/admin/dashboard',
    element: <AdminDashboard />,
    visible: false,
  },
  {
    name: 'User Management',
    path: '/admin/users',
    element: <UserManagement />,
    visible: false,
  },
  {
    name: 'Institution Management',
    path: '/admin/institutions',
    element: <InstitutionManagement />,
    visible: false,
  },
  {
    name: 'Admin Policy Management',
    path: '/admin/policies',
    element: <AdminPolicyManagement />,
    visible: false,
  },
  {
    name: 'System Settings',
    path: '/admin/settings',
    element: <SystemSettings />,
    visible: false,
  },
  {
    name: 'Admin Notifications',
    path: '/admin/notifications',
    element: <AdminNotifications />,
    visible: false,
  },
  {
    name: 'Admin Reports',
    path: '/admin/reports',
    element: <AdminReports />,
    visible: false,
  },
  // Institution routes
  {
    name: 'Institution Dashboard',
    path: '/institution/dashboard',
    element: <InstitutionDashboard />,
    visible: false,
  },
  {
    name: 'Institution Policy Management',
    path: '/institution/policies',
    element: <InstitutionPolicyManagement />,
    visible: false,
  },
  {
    name: 'Student Management',
    path: '/institution/students',
    element: <StudentManagement />,
    visible: false,
  },
  {
    name: 'AI Recommendations',
    path: '/institution/recommendations',
    element: <AIRecommendations />,
    visible: false,
  },
  {
    name: 'Resource Monitoring',
    path: '/institution/monitoring',
    element: <ResourceMonitoring />,
    visible: false,
  },
  {
    name: 'Institution Notifications',
    path: '/institution/notifications',
    element: <InstitutionNotifications />,
    visible: false,
  },
  // Student routes
  {
    name: 'Student Dashboard',
    path: '/student/dashboard',
    element: <StudentDashboard />,
    visible: false,
  },
  {
    name: 'Resource Library',
    path: '/student/resources',
    element: <ResourceLibrary />,
    visible: false,
  },
  {
    name: 'My Progress',
    path: '/student/progress',
    element: <StudentProgress />,
    visible: false,
  },
  {
    name: 'Student Notifications',
    path: '/student/notifications',
    element: <StudentNotifications />,
    visible: false,
  },
];

export default routes;
