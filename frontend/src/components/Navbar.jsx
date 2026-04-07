import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/customers', label: 'Customers', icon: '👥' },
    { path: '/rooms', label: 'Rooms', icon: '🏠' },
    { path: '/bookings', label: 'Bookings', icon: '📅' },
    { path: '/payments', label: 'Payments', icon: '💳' },
    { path: '/service-usage', label: 'Service Usage', icon: '🧾' },
    { path: '/staff', label: 'Staff', icon: '👔' },
    { path: '/reports', label: 'Reports', icon: '📈' },
  ]

  return (
    <nav className="navbar-custom">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/dashboard" className="navbar-brand">
          <span className="navbar-icon">🏨</span>
          <span className="navbar-text">NexStay</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-desktop-menu">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="navbar-link"
              title={item.label}
            >
              <span className="navbar-link-icon">{item.icon}</span>
              <span className="navbar-link-text">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* User Menu & Mobile Toggle */}
        <div className="navbar-end">
          {/* User Info */}
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <div className="user-name">{user?.username}</div>
              <div className="user-role">Administrator</div>
            </div>
          </div>

          {/* Dropdown Menu */}
          <div className="navbar-dropdown">
            <button
              className="btn-dropdown"
              onClick={() => setIsOpen(!isOpen)}
              title="User Menu"
            >
              ⋮
            </button>
            {isOpen && (
              <div className="dropdown-menu show">
                <button
                  className="dropdown-item logout"
                  onClick={handleLogout}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="navbar-toggle"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            title="Menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="navbar-mobile-menu">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="mobile-menu-item"
              onClick={() => setShowMobileMenu(false)}
            >
              <span className="mobile-menu-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="mobile-menu-divider"></div>
          <button
            className="mobile-menu-logout"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      )}
    </nav>
  )
}
