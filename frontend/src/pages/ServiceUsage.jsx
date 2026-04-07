import { useEffect, useMemo, useState } from 'react'
import { bookingService, serviceService, serviceUsageService } from '../services/api'

export default function ServiceUsage() {
  const [showForm, setShowForm] = useState(false)
  const [bookings, setBookings] = useState([])
  const [services, setServices] = useState([])
  const [usageRecords, setUsageRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formData, setFormData] = useState({
    booking_id: '',
    service_id: '',
    quantity: 1,
  })

  useEffect(() => {
    loadPageData()
  }, [])

  const loadPageData = async () => {
    setLoading(true)
    setError('')

    const [bookingsResult, servicesResult, usageResult] = await Promise.allSettled([
      bookingService.getAll(),
      serviceService.getAll(),
      serviceUsageService.getAll(),
    ])

    if (bookingsResult.status === 'fulfilled') {
      setBookings(bookingsResult.value.data)
    } else {
      const errorMsg = bookingsResult.reason?.response?.data?.detail || 'Failed to load bookings'
      setError((prev) => (prev ? `${prev}. ${errorMsg}` : errorMsg))
    }

    if (servicesResult.status === 'fulfilled') {
      setServices(servicesResult.value.data)
    } else {
      const errorMsg = servicesResult.reason?.response?.data?.detail || 'Failed to load services'
      setError((prev) => (prev ? `${prev}. ${errorMsg}` : errorMsg))
    }

    if (usageResult.status === 'fulfilled') {
      setUsageRecords(usageResult.value.data)
    } else {
      setUsageRecords([])
      const errorMsg = usageResult.reason?.response?.data?.detail || 'Failed to load service usage records'
      setError((prev) => (prev ? `${prev}. ${errorMsg}` : errorMsg))
    }

    setLoading(false)
  }

  const selectedService = useMemo(() => {
    return services.find((s) => String(s.service_id) === String(formData.service_id))
  }, [services, formData.service_id])

  const estimatedTotal = useMemo(() => {
    if (!selectedService) {
      return 0
    }
    const qty = Number(formData.quantity) || 0
    return selectedService.cost * qty
  }, [selectedService, formData.quantity])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await serviceUsageService.create({
        booking_id: Number(formData.booking_id),
        service_id: Number(formData.service_id),
        quantity: Number(formData.quantity),
      })

      setSuccess('Service usage added successfully')
      setFormData({ booking_id: '', service_id: '', quantity: 1 })
      setShowForm(false)
      await loadPageData()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to save service usage'
      setError(errorMsg)
    }
  }

  const handleDelete = async (usageId) => {
    if (!window.confirm('Are you sure you want to delete this service usage?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await serviceUsageService.delete(usageId)
      setSuccess('Service usage deleted successfully')
      await loadPageData()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete service usage'
      setError(errorMsg)
    }
  }

  const getServiceName = (serviceId) => {
    const service = services.find((s) => s.service_id === serviceId)
    return service ? service.service_name : `Service #${serviceId}`
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>🧾 Service Usage</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm)
            setFormData({ booking_id: '', service_id: '', quantity: 1 })
          }}
        >
          {showForm ? 'Cancel' : 'Add Service to Booking'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5>Add Service Usage</h5>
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
                    {bookings.map((booking) => (
                      <option key={booking.booking_id} value={booking.booking_id}>
                        Booking #{booking.booking_id} - Room #{booking.room_id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Service</label>
                  <select
                    className="form-select"
                    value={formData.service_id}
                    onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                    required
                  >
                    <option value="">Select Service</option>
                    {services.map((service) => (
                      <option key={service.service_id} value={service.service_id}>
                        {service.service_name} - Rs. {service.cost.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row align-items-end">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <div className="alert alert-info mb-0">
                    Estimated Total: <strong>Rs. {estimatedTotal.toFixed(2)}</strong>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-success">Save Usage</button>
            </form>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="spinner-border"></div>
      ) : (
        <div className="card">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Usage ID</th>
                <th>Booking ID</th>
                <th>Service</th>
                <th>Quantity</th>
                <th>Total Cost</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {usageRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No service usage records found.
                  </td>
                </tr>
              ) : (
                usageRecords.map((usage) => (
                  <tr key={usage.usage_id}>
                    <td>{usage.usage_id}</td>
                    <td>{usage.booking_id}</td>
                    <td>{getServiceName(usage.service_id)}</td>
                    <td>{usage.quantity}</td>
                    <td>Rs. {usage.total_cost.toFixed(2)}</td>
                    <td>{new Date(usage.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(usage.usage_id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
