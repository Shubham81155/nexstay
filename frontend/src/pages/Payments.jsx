import { useState, useEffect } from 'react'
import { paymentService, bookingService } from '../services/api'
import { useData } from '../context/DataContext'

export default function Payments() {
  const [showForm, setShowForm] = useState(false)
  const [bookingsList, setBookingsList] = useState([])
  const [formData, setFormData] = useState({
    booking_id: '',
    amount: '',
    payment_method: 'Cash'
  })
  const { payments, setPayments, loading, setLoading, error, setError } = useData()

  useEffect(() => {
    fetchPayments()
    fetchBookings()
  }, [])

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const response = await paymentService.getAll()
      setPayments(response.data)
    } catch (err) {
      setError('Failed to load payments')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getAll()
      setBookingsList(response.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await paymentService.create(formData)
      setFormData({ booking_id: '', amount: '', payment_method: 'Cash' })
      setShowForm(false)
      fetchPayments()
    } catch (err) {
      setError('Failed to save payment')
      console.error(err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await paymentService.delete(id)
        fetchPayments()
      } catch (err) {
        setError('Failed to delete payment')
      }
    }
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>💳 Payments</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm)
            setFormData({ booking_id: '', amount: '', payment_method: 'Cash' })
          }}
        >
          {showForm ? 'Cancel' : 'Record Payment'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5>Record New Payment</h5>
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Booking</label>
                  <select
                    className="form-select"
                    value={formData.booking_id}
                    onChange={(e) => setFormData({ ...formData, booking_id: e.target.value })}
                    required
                  >
                    <option value="">Select Booking</option>
                    {bookingsList.map((b) => (
                      <option key={b.booking_id} value={b.booking_id}>Booking #{b.booking_id} - Rs. {b.total_charge.toFixed(2)}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    className="form-control"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Payment Method</label>
                <select
                  className="form-select"
                  value={formData.payment_method}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Check">Check</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
              <button type="submit" className="btn btn-success">Save Payment</button>
            </form>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="spinner-border"></div>
      ) : (
        <div className="card">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Payment ID</th>
                <th>Booking ID</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Method</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.payment_id}>
                  <td>{payment.payment_id}</td>
                  <td>{payment.booking_id}</td>
                  <td>Rs. {payment.amount.toFixed(2)}</td>
                  <td>{new Date(payment.payment_date).toLocaleDateString()}</td>
                  <td>{payment.payment_method}</td>
                  <td>
                    <span className={`badge ${payment.status === 'completed' ? 'status-active' : 'status-pending'}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(payment.payment_id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
