import React from 'react'
import { useState, useEffect } from 'react'

export default function ErrorBoundary({ children }) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const handleError = () => setHasError(true)
    window.addEventListener('error', handleError)
    return () => window.removeEventListener('error', handleError)
  }, [])

  if (hasError) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">
          <h4>Something went wrong</h4>
          <p>Please refresh the page and try again.</p>
          <button className="btn btn-danger" onClick={() => window.location.reload()}>
            Refresh Page
          </button>
        </div>
      </div>
    )
  }

  return children
}
