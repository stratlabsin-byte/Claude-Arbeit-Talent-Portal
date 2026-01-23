import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { RecruiterDashboard } from './pages/RecruiterDashboard';
import { ClientDashboard } from './pages/ClientDashboard';
import { ClientsList } from './pages/ClientsList';
import { ClientDetail } from './pages/ClientDetail';
import { JobsList } from './pages/JobsList';
import { JobDetail } from './pages/JobDetail';
import { JobForm } from './pages/JobForm';
import { CandidatesList } from './pages/CandidatesList';
import { CandidateDetail } from './pages/CandidateDetail';
import { CandidateStoryView } from './pages/CandidateStoryView';
import { Unauthorized } from './pages/Unauthorized';
import { Toaster } from './components/ui/sonner';
import { useAuth } from './contexts/AuthContext';
import { GovernanceLayout } from './pages/governance/GovernanceLayout';
import { RolesPermissions } from './pages/governance/RolesPermissions';
import { RoleAssignments } from './pages/governance/RoleAssignments';
import { AccessMatrix } from './pages/governance/AccessMatrix';
import { AuditLogs } from './pages/governance/AuditLogs';
import { CandidateBookingPage } from './pages/interviews/CandidateBookingPage';

const DashboardRouter = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'recruiter':
      return <RecruiterDashboard />;
    case 'client_user':
      return <ClientDashboard />;
    default:
      return <Navigate to="/unauthorized" replace />;
  }
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/book/:interviewId/:bookingToken" element={<CandidateBookingPage />} />
          
          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRouter />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clients"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recruiter']}>
                <ClientsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clients/:clientId"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recruiter']}>
                <ClientDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute>
                <JobsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/create"
            element={
              <ProtectedRoute>
                <JobForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/:jobId"
            element={
              <ProtectedRoute>
                <JobDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/:jobId/edit"
            element={
              <ProtectedRoute>
                <JobForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/:jobId/candidates"
            element={
              <ProtectedRoute>
                <CandidatesList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidates/:candidateId"
            element={
              <ProtectedRoute>
                <CandidateDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidates/:candidateId/story"
            element={
              <ProtectedRoute>
                <CandidateStoryView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/governance"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <GovernanceLayout />
              </ProtectedRoute>
            }
          >
            <Route path="roles" element={<RolesPermissions />} />
            <Route path="assignments" element={<RoleAssignments />} />
            <Route path="matrix" element={<AccessMatrix />} />
            <Route path="audit" element={<AuditLogs />} />
            <Route index element={<Navigate to="roles" replace />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;