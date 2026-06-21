import { Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './hooks/useTheme'
import { AuthProvider } from './hooks/useAuth'

import PublicLayout from './components/layout/PublicLayout'
import DashboardLayout from './components/layout/DashboardLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'

import Portfolio from './pages/public/Portfolio'

import Login from './pages/dashboard/Login'
import DashboardHome from './pages/dashboard/DashboardHome'
import ManageProjects from './pages/dashboard/ManageProjects'
import EditProject from './pages/dashboard/EditProject'
import ManageExperience from './pages/dashboard/ManageExperience'
import EditExperience from './pages/dashboard/EditExperience'
import ManageSkills from './pages/dashboard/ManageSkills'
import ManageCertifications from './pages/dashboard/ManageCertifications'
import ManageSocial from './pages/dashboard/ManageSocial'
import ManageResume from './pages/dashboard/ManageResume'
import SiteSettings from './pages/dashboard/SiteSettings'
import AnalyticsPage from './pages/dashboard/AnalyticsPage'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Portfolio />} />
          </Route>

          <Route path="/admin/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="projects" element={<ManageProjects />} />
            <Route path="projects/new" element={<EditProject />} />
            <Route path="projects/:id/edit" element={<EditProject />} />
            <Route path="experience" element={<ManageExperience />} />
            <Route path="experience/new" element={<EditExperience />} />
            <Route path="experience/:id/edit" element={<EditExperience />} />
            <Route path="skills" element={<ManageSkills />} />
            <Route path="certifications" element={<ManageCertifications />} />
            <Route path="social" element={<ManageSocial />} />
            <Route path="resume" element={<ManageResume />} />
            <Route path="settings" element={<SiteSettings />} />
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  )
}
