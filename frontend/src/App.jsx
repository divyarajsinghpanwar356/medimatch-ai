import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import Layout from './components/Layout'

// Public pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Patient pages
import PatientDashboard from './pages/patient/PatientDashboard'
import CaseIntakePage from './pages/patient/CaseIntakePage'
import CaseDetailPage from './pages/patient/CaseDetailPage'
import MyCasesPage from './pages/patient/MyCasesPage'
import HealthTimeline from './pages/patient/HealthTimeline'
import PatientAppointmentsPage from './pages/patient/PatientAppointmentsPage'

// Doctor pages
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import DoctorCasesPage from './pages/doctor/DoctorCasesPage'
import DoctorCaseDetailPage from './pages/doctor/DoctorCaseDetailPage'
import DoctorAppointmentsPage from './pages/doctor/DoctorAppointmentsPage'

function PatientLayout({ children }) {
  return (
    <ProtectedRoute requiredRole="patient">
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

function DoctorLayout({ children }) {
  return (
    <ProtectedRoute requiredRole="doctor">
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Patient routes */}
        <Route path="/patient/dashboard" element={<PatientLayout><PatientDashboard /></PatientLayout>} />
        <Route path="/patient/intake" element={<PatientLayout><CaseIntakePage /></PatientLayout>} />
        <Route path="/patient/case/:id" element={<PatientLayout><CaseDetailPage /></PatientLayout>} />
        <Route path="/patient/cases" element={<PatientLayout><MyCasesPage /></PatientLayout>} />
        <Route path="/patient/timeline" element={<PatientLayout><HealthTimeline /></PatientLayout>} />
        <Route path="/patient/appointments" element={<PatientLayout><PatientAppointmentsPage /></PatientLayout>} />

        {/* Doctor routes */}
        <Route path="/doctor/dashboard" element={<DoctorLayout><DoctorDashboard /></DoctorLayout>} />
        <Route path="/doctor/cases" element={<DoctorLayout><DoctorCasesPage /></DoctorLayout>} />
        <Route path="/doctor/case/:id" element={<DoctorLayout><DoctorCaseDetailPage /></DoctorLayout>} />
        <Route path="/doctor/appointments" element={<DoctorLayout><DoctorAppointmentsPage /></DoctorLayout>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
