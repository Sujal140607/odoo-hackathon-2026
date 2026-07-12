import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import DriversPage from './pages/DriversPage';
import TripDispatcherPage from './pages/TripDispatcherPage';

// Placeholder stubs for teammate-owned screens
const Placeholder = ({ title }) => (
  <div className="main-content">
    <div className="page-header">
      <div className="page-title">{title}</div>
      <div className="breadcrumb">Operations <span>›</span> {title}</div>
    </div>
    <div className="page-body">
      <div className="empty-state">
        <span className="empty-icon">🔒</span>
        <p>This module is out of scope for this build.</p>
      </div>
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="brand-icon">🚚</div>
            <div>
              <div className="brand">Transitops</div>
              <div className="brand-sub">Operations Hub</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            <NavLink to="/dashboard" className="nav-item">
              <span className="nav-icon">🎛️</span> Dashboard
            </NavLink>
            <NavLink to="/schedules" className="nav-item">
              <span className="nav-icon">📅</span> Schedules
            </NavLink>
            <NavLink to="/tracking" className="nav-item">
              <span className="nav-icon">📍</span> Tracking
            </NavLink>
            <NavLink to="/operations" className="nav-item">
              <span className="nav-icon">🚛</span> Operations
            </NavLink>
            
            {/* Our active module link mimicking "Drivers" in the screenshot */}
            <NavLink to="/drivers" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">🚌</span> Drivers
            </NavLink>
            
            {/* Dispatcher under Drivers */}
            <NavLink to="/trips" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">📦</span> Dispatch
            </NavLink>

            <NavLink to="/settings" className="nav-item">
              <span className="nav-icon">⚙️</span> Settings
            </NavLink>
          </nav>

          {/* User Profile in Sidebar */}
          <div className="sidebar-footer">
            <div className="sidebar-user-avatar">👤</div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">Admin User</span>
              <span className="sidebar-user-role">Fleet Manager</span>
            </div>
          </div>
        </aside>

        {/* Main Area */}
        <div className="main-wrapper">
          {/* Top Navigation Bar */}
          <header className="top-nav">
            <div className="top-nav-left">
              <div className="top-search">
                <span className="search-icon">🔍</span>
                <input placeholder="Search vehicles, plates or status..." />
              </div>
            </div>
            <div className="top-nav-right">
              <div className="top-links">
                <span>Live View</span>
                <span>Reports</span>
                <span>Maintenance</span>
              </div>
              <button className="btn btn-primary" style={{ height: 36 }}>Create New</button>
              <div className="top-icons">
                <span style={{ cursor: 'pointer' }}>🔔</span>
                <span style={{ cursor: 'pointer' }}>❓</span>
              </div>
              <div className="top-avatar">👱</div>
            </div>
          </header>

          {/* Routes */}
          <Routes>
            <Route path="/" element={<Navigate to="/drivers" replace />} />
            <Route path="/drivers" element={<DriversPage />} />
            <Route path="/trips"   element={<TripDispatcherPage />} />
            
            {/* Stubs */}
            <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
            <Route path="/schedules" element={<Placeholder title="Schedules" />} />
            <Route path="/tracking" element={<Placeholder title="Tracking" />} />
            <Route path="/operations" element={<Placeholder title="Operations" />} />
            <Route path="/settings" element={<Placeholder title="System Settings" />} />
            <Route path="*" element={<Placeholder title="Not Found" />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
