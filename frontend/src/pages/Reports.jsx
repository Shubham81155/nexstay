import { useState, useEffect } from 'react'
import { reportService } from '../services/api'

export default function Reports() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState(null)
  const [occupancy, setOccupancy] = useState(null)
  const [servicesReport, setServicesReport] = useState([])
  const [bookings, setBookings] = useState([])
  const [revenue, setRevenue] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadReportData(activeTab)
  }, [activeTab])

  const loadReportData = async (tab) => {
    setLoading(true)
    setError('')
    try {
      switch (tab) {
        case 'dashboard':
          const dashResponse = await reportService.getDashboardStats()
          setStats(dashResponse.data)
          break
        case 'occupancy':
          const occResponse = await reportService.getOccupancyReport()
          setOccupancy(occResponse.data)
          break
        case 'services':
          const servResponse = await reportService.getServicesReport()
          setServicesReport(servResponse.data)
          break
        case 'bookings':
          const bookResponse = await reportService.getBookingsReport()
          setBookings(bookResponse.data)
          break
        case 'revenue':
          const revResponse = await reportService.getRevenueReport()
          setRevenue(revResponse.data)
          break
        default:
          break
      }
    } catch (err) {
      setError('Failed to load report data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>📊 Reports</h1>
        <button className="btn btn-secondary" onClick={handlePrint}>
          🖨️ Print
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'occupancy' ? 'active' : ''}`}
            onClick={() => setActiveTab('occupancy')}
          >
            Occupancy
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'revenue' ? 'active' : ''}`}
            onClick={() => setActiveTab('revenue')}
          >
            Revenue
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            Services
          </button>
        </li>
      </ul>

      {loading && <div className="spinner-border"></div>}

      {!loading && activeTab === 'dashboard' && stats && (
        <div className="row">
          <div className="col-md-4 mb-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">Total Bookings</h5>
                <h2 className="text-primary">{stats.total_bookings}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">Total Revenue</h5>
                <h2 className="text-success">Rs. {stats.total_revenue.toFixed(2)}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title">Active Bookings</h5>
                <h2 className="text-warning">{stats.active_bookings}</h2>
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && activeTab === 'occupancy' && occupancy && (
        <div className="card">
          <div className="card-body">
            <h5>Room Occupancy Report</h5>
            <div className="row text-center mt-4">
              <div className="col-md-4">
                <h6>Total Rooms</h6>
                <h3>{occupancy.total_rooms}</h3>
              </div>
              <div className="col-md-4">
                <h6>Booked Rooms</h6>
                <h3>{occupancy.booked_rooms}</h3>
              </div>
              <div className="col-md-4">
                <h6>Available Rooms</h6>
                <h3>{occupancy.available_rooms}</h3>
              </div>
            </div>
            <div className="mt-4">
              <h6>Occupancy Rate</h6>
              <div className="progress" style={{ height: '30px' }}>
                <div
                  className="progress-bar bg-success"
                  role="progressbar"
                  style={{ width: `${occupancy.occupancy_rate}%` }}
                >
                  {occupancy.occupancy_rate.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && activeTab === 'bookings' && bookings.length > 0 && (
        <div className="card">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Charge</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.booking_id}>
                  <td>{booking.booking_id}</td>
                  <td>{booking.customer_id}</td>
                  <td>{booking.room_id}</td>
                  <td>{new Date(booking.check_in_date).toLocaleDateString()}</td>
                  <td>{new Date(booking.check_out_date).toLocaleDateString()}</td>
                  <td>Rs. {booking.total_charge.toFixed(2)}</td>
                  <td>{booking.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && activeTab === 'revenue' && revenue && (
        <div className="card">
          <div className="card-body">
            <h5>Revenue Report</h5>
            <div className="row mt-4 text-center">
              <div className="col-md-6">
                <h6>Total Revenue</h6>
                <h3 className="text-success">Rs. {revenue.total_revenue.toFixed(2)}</h3>
              </div>
              <div className="col-md-6">
                <h6>Payment Count</h6>
                <h3>{revenue.payment_count}</h3>
              </div>
            </div>
            <div className="mt-4">
              <h6>Payments</h6>
              <table className="table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Booking</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Method</th>
                  </tr>
                </thead>
                <tbody>
                  {revenue.payments.map((payment) => (
                    <tr key={payment.payment_id}>
                      <td>{payment.payment_id}</td>
                      <td>{payment.booking_id}</td>
                      <td>Rs. {payment.amount.toFixed(2)}</td>
                      <td>{new Date(payment.payment_date).toLocaleDateString()}</td>
                      <td>{payment.payment_method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!loading && activeTab === 'services' && servicesReport.length > 0 && (
        <div className="card">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Service</th>
                <th>Cost</th>
                <th>Usage Count</th>
                <th>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {servicesReport.map((service) => (
                <tr key={service.service_id}>
                  <td>{service.service_name}</td>
                  <td>Rs. {service.cost.toFixed(2)}</td>
                  <td>{service.usage_count}</td>
                  <td>Rs. {service.total_revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
