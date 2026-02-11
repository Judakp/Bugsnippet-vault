import { Link, useLocation } from 'react-router-dom'

export default function Navigation() {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="navigation">
      <div className="navigation-content">
        <div className="navigation-brand">
          <h1 className="navigation-title">BugSnippet Vault</h1>
        </div>
        <div className="navigation-menu">
          <Link
            to="/dashboard"
            className={`navigation-link ${isActive('/dashboard') ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            to="/report"
            className={`navigation-link ${isActive('/report') ? 'active' : ''}`}
          >
            Report
          </Link>
        </div>
      </div>
    </nav>
  )
}
