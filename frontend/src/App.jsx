import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { Home, History, BarChart3, Sofa, Menu, X, ChevronRight } from 'lucide-react'
import HomePage from './pages/Home'
import HistoryPage from './pages/History'
import AdminDashboard from './pages/AdminDashboard'
import ToastProvider from './components/ToastProvider'

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(0,0,0,0.5)' }}
          onClick={onClose}
        />
      )}
      <nav className={`sidebar${isOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">🪑</div>
          <div className="logo-title">Sri Venkata Sai Furniture Works</div>
          <div className="logo-subtitle">AI Mood Board Assistant</div>
        </div>

        <div className="sidebar-nav">
          <div className="nav-section-label">Customer</div>
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={onClose}>
            <Sofa size={18} className="nav-icon" />
            Generate Mood Board
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={onClose}>
            <History size={18} className="nav-icon" />
            Generation History
          </NavLink>

          <div className="nav-section-label">Admin</div>
          <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={onClose}>
            <BarChart3 size={18} className="nav-icon" />
            Analytics Dashboard
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <p>
            Sri Venkata Sai<br />
            Furniture Works<br />
            <span style={{ color: 'var(--clr-gold)', fontWeight: 600 }}>AI Powered ✨</span>
          </p>
        </div>
      </nav>
    </>
  )
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <div className="app-shell">
          <button
            className="mobile-nav-toggle"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle navigation"
            id="mobile-nav-toggle"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <div className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </div>
        </div>
      </ToastProvider>
    </BrowserRouter>
  )
}
