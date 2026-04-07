import { useEffect, useState } from 'react'
import { reportService } from '../services/api'
import './Dashboard.css'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const fetchStats = async () => {
    try {
      const response = await reportService.getDashboardStats()
      setStats(response.data)
      setError('')
    } catch (err) {
      setError('Failed to load dashboard statistics. Please try again.')
      console.error(err)
    }
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await fetchStats()
      setLoading(false)
    }
    load()
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchStats()
    setRefreshing(false)
  }

  const StatCard = ({ title, value, icon, color, index }) => (
    <div className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
      <div className="stat-card-header" style={{ backgroundColor: color }}>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-card-body">
        <p className="stat-title">{title}</p>
        <h3 className="stat-value" style={{ color }}>{value}</h3>
      </div>
      <div className="stat-card-footer"></div>
    </div>
  )

  const QuickLink = ({ href, icon, label, index }) => (
    <a href={href} className="quick-link" style={{ animationDelay: `${index * 0.05}s` }}>
      <span className="quick-link-icon">{icon}</span>
      <span className="quick-link-text">{label}</span>
      <span className="quick-link-arrow">→</span>
    </a>
  )

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>📊 Dashboard</h1>
          <p className="dashboard-subtitle">Welcome back! Here's your hotel overview</p>
        </div>
        <button
          className="btn-refresh"
          onClick={handleRefresh}
          disabled={refreshing}
          title="Refresh Dashboard"
        >
          {refreshing ? (
            <>
              <span className="spinner-small"></span>
              <span>Refreshing...</span>
            </>
          ) : (
            <>
              <span>🔄</span>
              <span>Refresh</span>
            </>
          )}
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert-error">
          <span>⚠️ {error}</span>
          <button onClick={() => setError('')} className="btn-close-alert">✕</button>
        </div>
      )}

      {!stats ? (
        <div className="no-data">
          <p>📭 No data available. Please try refreshing.</p>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="stats-grid">
            <StatCard
              title="Total Bookings"
              value={stats.total_bookings}
              icon="📅"
              color="#007bff"
              index={0}
            />
            <StatCard
              title="Total Revenue"
              value={`Rs. ${stats.total_revenue.toFixed(2)}`}
              icon="💰"
              color="#28a745"
              index={1}
            />
            <StatCard
              title="Total Customers"
              value={stats.total_customers}
              icon="👥"
              color="#ff9800"
              index={2}
            />
            <StatCard
              title="Total Rooms"
              value={stats.total_rooms}
              icon="🏠"
              color="#9c27b0"
              index={3}
            />
            <StatCard
              title="Available Rooms"
              value={stats.available_rooms}
              icon="✅"
              color="#4caf50"
              index={4}
            />
            <StatCard
              title="Active Bookings"
              value={stats.active_bookings}
              icon="🔄"
              color="#2196f3"
              index={5}
            />
            <StatCard
              title="Pending Payments"
              value={stats.pending_payments}
              icon="⏳"
              color="#f44336"
              index={6}
            />
            <StatCard
              title="Total Staff"
              value={stats.total_staff || 0}
              icon="👔"
              color="#6f42c1"
              index={7}
            />
          </div>

          {/* Quick Actions Section */}
          <div className="dashboard-section">
            <h2>⚡ Quick Actions</h2>
            <div className="quick-links-grid">
              <QuickLink href="/customers" icon="👥" label="Manage Customers" index={0} />
              <QuickLink href="/rooms" icon="🏠" label="Manage Rooms" index={1} />
              <QuickLink href="/bookings" icon="📅" label="Manage Bookings" index={2} />
              <QuickLink href="/payments" icon="💳" label="View Payments" index={3} />
              <QuickLink href="/service-usage" icon="🧾" label="Add Booking Services" index={4} />
              <QuickLink href="/staff" icon="👔" label="Manage Staff" index={5} />
            </div>
          </div>

          {/* Usage Tips */}
          <div className="dashboard-section tips-section">
            <h2>💡 Usage Tips</h2>
            <div className="tips-grid">
              <div className="tip-card">
                <span className="tip-icon">1️⃣</span>
                <p><strong>Manage Bookings:</strong> Create and track guest reservations efficiently</p>
              </div>
              <div className="tip-card">
                <span className="tip-icon">2️⃣</span>
                <p><strong>Room Inventory:</strong> Monitor room availability and maintenance status</p>
              </div>
              <div className="tip-card">
                <span className="tip-icon">3️⃣</span>
                <p><strong>Financial Reports:</strong> View detailed revenue and payment analytics</p>
              </div>
              <div className="tip-card">
                <span className="tip-icon">4️⃣</span>
                <p><strong>Staff Management:</strong> Organize staff and track responsibilities</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

