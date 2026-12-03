import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import LoginPage from './pages/Login/LoginPage'
import { PlaceholderPage } from './pages/PlaceholderPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<PlaceholderPage title="Dashboard" />} />
          <Route path="/prospecting" element={<PlaceholderPage title="Prospecção" />} />
          <Route path="/companies" element={<PlaceholderPage title="Empresas" />} />
          <Route path="/companies/:id" element={<PlaceholderPage title="Detalhes da empresa" />} />
          <Route path="/audits" element={<PlaceholderPage title="Auditorias" />} />
          <Route path="/crm" element={<PlaceholderPage title="CRM" />} />
          <Route path="/settings" element={<PlaceholderPage title="Configurações" />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
