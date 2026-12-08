import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import LoginPage from './pages/Login/LoginPage'
import RegisterPage from './pages/Register/RegisterPage'
import DashboardPage from './pages/Dashboard/DashboardPage'
import PdfImportPage from './pages/PdfImport/PdfImportPage'
import CompaniesPage from './pages/Companies/CompaniesPage'
import CompanyDetailsPage from './pages/Companies/CompanyDetailsPage'
import AuditsPage from './pages/Audits/AuditsPage'
import CrmPage from './pages/CRM/CrmPage'
import SettingsPage from './pages/Settings/SettingsPage'
import FoldersPage from './pages/Folders/FoldersPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/import-pdf" element={<PdfImportPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/folders" element={<FoldersPage />} />
          <Route path="/companies/:id" element={<CompanyDetailsPage />} />
          <Route path="/audits" element={<AuditsPage />} />
          <Route path="/crm" element={<CrmPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
