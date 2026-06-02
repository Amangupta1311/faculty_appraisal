import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import FacultyForm from './pages/FacultyForm'
import FacultyDashboard from './pages/FacultyDashboard'
import AdminPanel from './pages/AdminPanel'
import AdminFacultyDashboard from './pages/AdminFacultyDashboard'
import AdminSubmissionView from './pages/AdminSubmissionView'
import ProtectedRoute from './components/ProtectedRoute'
import AnimatedBackground from './components/ui/AnimatedBackground'

function HomeRedirect() {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  return <Navigate to="/faculty-dashboard" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AnimatedBackground />
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/faculty-dashboard"
          element={
            <ProtectedRoute requiredRole="faculty">
              <FacultyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty-form"
          element={
            <ProtectedRoute requiredRole="faculty">
              <FacultyForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/faculty"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminFacultyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/submission/:empCode/:date"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminSubmissionView />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<HomeRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}
