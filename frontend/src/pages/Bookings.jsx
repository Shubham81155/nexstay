import { useState, useEffect } from 'react'
import { bookingService, customerService, roomService, serviceUsageService } from '../services/api'
import { useData } from '../context/DataContext'

export default function Bookings() {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [customersList, setCustomersList] = useState([])
  const [roomsList, setRoomsList] = useState([])
  const [refreshingBookings, setRefreshingBookings] = useState(false)
  const [showCheckoutModal, setShowCheckoutModal] = useState(false)
  const [checkoutData, setCheckoutData] = useState(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [bookingServices, setBookingServices] = useState([])
  const [formData, setFormData] = useState({
    customer_id: '',
    room_id: '',
    check_in_date: '',
    check_out_date: '',
    total_charge: ''
  })
  const { bookings, setBookings, loading, setLoading, error, setError } = useData()

  useEffect(() => {
    fetchBookings()
    fetchCustomers()
    fetchRooms()
  }, [])

  const getErrorMessage = (detail, fallback) => {
    if (!detail) return fallback
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((item) => item?.msg || item?.message || JSON.stringify(item))
        .join(', ')
    }
    if (typeof detail === 'object') {
      return detail.message || JSON.stringify(detail)
    }
    return fallback
  }

  const fetchBookings = async ({ useGlobalLoading = true } = {}) => {
    if (useGlobalLoading) {
      setLoading(true)
    } else {
      setRefreshingBookings(true)
    }

    try {
      const response = await bookingService.getAll()
      setBookings(response.data)
    } catch (err) {
      setError('Failed to load bookings')
      console.error(err)
    } finally {
      if (useGlobalLoading) {
        setLoading(false)
      } else {
        setRefreshingBookings(false)
      }
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await customerService.getAll()
      setCustomersList(response.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchRooms = async () => {
    try {
      const response = await roomService.getAvailable()
      setRoomsList(response.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        customer_id: Number(formData.customer_id),
        room_id: Number(formData.room_id),
        check_in_date: formData.check_in_date,
        check_out_date: formData.check_out_date,
      }

      if (formData.total_charge !== '' && formData.total_charge !== null && formData.total_charge !== undefined) {
        payload.total_charge = Number(formData.total_charge)
      }

      if (editingId) {
        await bookingService.update(editingId, payload)
      } else {
        await bookingService.create(payload)
      }
      setFormData({ customer_id: '', room_id: '', check_in_date: '', check_out_date: '', total_charge: '' })
      setShowForm(false)
      setEditingId(null)
      await fetchBookings({ useGlobalLoading: false })
    } catch (err) {
      const errorMsg = getErrorMessage(err.response?.data?.detail, 'Failed to save booking')
      setError(errorMsg)
      console.error(err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await bookingService.delete(id)
        await fetchBookings({ useGlobalLoading: false })
      } catch (err) {
        setError('Failed to delete booking')
      }
    }
  }

  const handleEdit = (booking) => {
    setFormData({
      customer_id: booking.customer_id,
      room_id: booking.room_id,
      check_in_date: booking.check_in_date.split('T')[0],
      check_out_date: booking.check_out_date.split('T')[0],
      total_charge: booking.total_charge
    })
    setEditingId(booking.booking_id)
    setShowForm(true)
  }

  const handleCheckout = async (booking) => {
    // Check if already checked out
    if (booking.status === 'checked_out') {
      setError('Booking is already checked out')
      return
    }

    setCheckoutLoading(true)
    try {
      // Fetch services for this booking
      const servicesResponse = await serviceUsageService.getByBookingId(booking.booking_id)
      setBookingServices(servicesResponse.data || [])

      // Call checkout endpoint
      const response = await bookingService.checkout(booking.booking_id)
      setCheckoutData({
        ...response.data,
        booking,
        services: servicesResponse.data || []
      })
      setShowCheckoutModal(true)
      await fetchBookings({ useGlobalLoading: false })
    } catch (err) {
      const errorMsg = getErrorMessage(err.response?.data?.detail, 'Failed to checkout booking')
      setError(errorMsg)
      console.error(err)
    } finally {
      setCheckoutLoading(false)
    }
  }

  const currentBooking = bookings.find((booking) => booking.booking_id === editingId)
  const roomsForForm = editingId && currentBooking
    ? [
        ...roomsList,
        {
          room_id: currentBooking.room_id,
          room_number: `Room #${currentBooking.room_id}`,
          room_type: 'Current Room',
        },
      ]
    : roomsList

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>📅 Bookings</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm)
            setEditingId(null)
            setFormData({ customer_id: '', room_id: '', check_in_date: '', check_out_date: '', total_charge: '' })
          }}
        >
          {showForm ? 'Cancel' : 'Add Booking'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5>{editingId ? 'Edit' : 'Add New'} Booking</h5>
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Customer</label>
                  <select
                    className="form-select"
                    value={formData.customer_id}
                    onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                    required
                  >
                    <option value="">Select Customer</option>
                    {customersList.map((c) => (
                      <option key={c.customer_id} value={c.customer_id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Room</label>
                  <select
                    className="form-select"
                    value={formData.room_id}
                    onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                    required
                  >
                    <option value="">Select Room</option>
                    {roomsForForm.map((r) => (
                      <option key={r.room_id} value={r.room_id}>{r.room_number} - {r.room_type}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Check-in Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.check_in_date}
                    onChange={(e) => setFormData({ ...formData, check_in_date: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Check-out Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.check_out_date}
                    onChange={(e) => setFormData({ ...formData, check_out_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Total Charge (leave blank for auto-calculation)</label>
                <input
                  type="number"
                  className="form-control"
                  step="0.01"
                  value={formData.total_charge}
                  onChange={(e) => setFormData({ ...formData, total_charge: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-success">Save</button>
            </form>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="spinner-border"></div>
      ) : (
        <div className="card">
          {refreshingBookings && (
            <div className="px-3 pt-3 text-muted">Refreshing bookings...</div>
          )}
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Charge</th>
                <th>Status</th>
                <th>Actions</th>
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
                  <td>Rs. {Number(booking.total_charge || 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${booking.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-info me-2"
                      onClick={() => handleEdit(booking)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleCheckout(booking)}
                      disabled={booking.status === 'checked_out' || checkoutLoading}
                    >
                      Checkout
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(booking.booking_id)}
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

      {/* Checkout Modal */}
      {showCheckoutModal && checkoutData && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">🧾 Checkout Details - Booking #{checkoutData.booking_id}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCheckoutModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>Customer ID:</strong> {checkoutData.booking.customer_id}
                  </div>
                  <div className="col-md-6">
                    <strong>Room ID:</strong> {checkoutData.booking.room_id}
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>Check-in:</strong> {new Date(checkoutData.booking.check_in_date).toLocaleDateString()}
                  </div>
                  <div className="col-md-6">
                    <strong>Check-out:</strong> {new Date(checkoutData.booking.check_out_date).toLocaleDateString()}
                  </div>
                </div>

                <hr />

                {/* Room Charge Calculation */}
                <div className="card mb-3">
                  <div className="card-body">
                    <h6 className="card-title">Room Charge Calculation</h6>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Price per night:</span>
                      <strong>Rs. {checkoutData.price_per_night.toFixed(2)}</strong>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Number of days:</span>
                      <strong>{checkoutData.days} day(s)</strong>
                    </div>
                    <div className="d-flex justify-content-between border-top pt-2" style={{ color: '#0066cc' }}>
                      <span>
                        <strong>Room Charge:</strong>
                      </span>
                      <strong>Rs. {checkoutData.room_charge.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>

                {/* Services */}
                {checkoutData.services && checkoutData.services.length > 0 && (
                  <div className="card mb-3">
                    <div className="card-body">
                      <h6 className="card-title">Services Used</h6>
                      <div className="table-responsive">
                        <table className="table table-sm mb-0">
                          <thead>
                            <tr>
                              <th>Service ID</th>
                              <th>Qty</th>
                              <th className="text-end">Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {checkoutData.services.map((service) => (
                              <tr key={service.usage_id}>
                                <td>{service.service_id}</td>
                                <td>{service.quantity}</td>
                                <td className="text-end">Rs. {service.total_cost.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="d-flex justify-content-between border-top pt-2 mt-2" style={{ color: '#27ae60' }}>
                        <span>
                          <strong>Total Service Charges:</strong>
                        </span>
                        <strong>Rs. {checkoutData.service_charges.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {checkoutData.service_charges === 0 && (
                  <div className="alert alert-info" role="alert">
                    No services associated with this booking
                  </div>
                )}

                {/* Total Amount */}
                <div className="card bg-light border-primary">
                  <div className="card-body">
                    <div className="d-flex justify-content-between" style={{ fontSize: '1.2em' }}>
                      <span>
                        <strong>Grand Total:</strong>
                      </span>
                      <strong style={{ color: '#d63031', fontSize: '1.4em' }}>
                        Rs. {checkoutData.total_charge.toFixed(2)}
                      </strong>
                    </div>
                    <small className="text-muted d-block mt-2">
                      Payment Date: {new Date(checkoutData.payment_date).toLocaleDateString()}
                    </small>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCheckoutModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => {
                    setShowCheckoutModal(false)
                    alert(`✅ Checkout successful! Payment ID: ${checkoutData.payment_id}\nTotal paid: Rs. ${checkoutData.total_charge.toFixed(2)}`)
                  }}
                >
                  ✓ Checkout Complete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
