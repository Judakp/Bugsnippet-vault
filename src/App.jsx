import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './Navigation'
import DashboardPage from './DashboardPage'
import ReportPage from './ReportPage'
import VaultFooter from './VaultFooter'

function App() {
  return (
    <div className="app-container">
      <Navigation />
      
      <div className="app-main">
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>

      <VaultFooter />
    </div>
  )
}

export default App
