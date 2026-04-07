import React, { createContext, useState, useCallback } from 'react'

export const DataContext = createContext()

export const DataProvider = ({ children }) => {
  const [customers, setCustomers] = useState([])
  const [rooms, setRooms] = useState([])
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const clearError = useCallback(() => setError(null), [])

  return (
    <DataContext.Provider value={{
      customers, setCustomers,
      rooms, setRooms,
      bookings, setBookings,
      payments, setPayments,
      services, setServices,
      staff, setStaff,
      loading, setLoading,
      error, setError,
      clearError
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => {
  const context = React.useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within DataProvider')
  }
  return context
}
