import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Toast } from './components/common/Toast';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { MyAssignments } from './pages/student/MyAssignments';
import { CourseAssignmentsPage } from './pages/student/CourseAssignmentsPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageAssignments } from './pages/admin/ManageAssignments';
import { ProfessorCourseAssignmentsPage } from './pages/admin/ProfessorCourseAssignmentsPage';
import { Students } from './pages/admin/Students';
import { isProfessor, getRoleHome } from './utils/auth';

function ProtectedRoute({ allowedRole, children }) {
  const { currentUser, isSessionValid } = useApp();

  if (!currentUser || !isSessionValid) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole) {
    const userIsProf = isProfessor(currentUser);
    const needsProf = allowedRole === 'admin' || allowedRole === 'professor';
    if (userIsProf !== needsProf) {
      return <Navigate to={getRoleHome(currentUser)} replace />;
    }
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { currentUser, isSessionValid } = useApp();
  if (currentUser && isSessionValid) {
    return <Navigate to={getRoleHome(currentUser)} replace />;
  }
  return children;
}

function HomeRedirect() {
  const { currentUser, isSessionValid } = useApp();
  if (!currentUser || !isSessionValid) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getRoleHome(currentUser)} replace />;
}

function AppRoutes() {
  const { toast, dismissToast } = useApp();

  return (
    <>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login initialMode="login" />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Login initialMode="register" />
            </PublicOnlyRoute>
          }
        />

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/courses/:courseId"
          element={
            <ProtectedRoute allowedRole="student">
              <CourseAssignmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/assignments"
          element={
            <ProtectedRoute allowedRole="student">
              <MyAssignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute allowedRole="student">
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Professor (Admin) Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/courses/:courseId"
          element={
            <ProtectedRoute allowedRole="admin">
              <ProfessorCourseAssignmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/assignments"
          element={
            <ProtectedRoute allowedRole="admin">
              <ManageAssignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students"
          element={
            <ProtectedRoute allowedRole="admin">
              <Students />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute allowedRole="admin">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<HomeRedirect />} />
      </Routes>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
