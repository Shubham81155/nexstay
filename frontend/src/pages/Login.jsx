import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ToastContext } from '../components/Toast'
import { authService } from '../services/api'
import './Login.css'

export default function Login() {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const toastContext = useContext(ToastContext)
  const addToast = toastContext?.addToast || (() => {})
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!userId.trim() || !password.trim()) {
      const msg = 'Please enter both username and password'
      setError(msg)
      addToast(msg, 'warning')
      setLoading(false)
      return
    }

    try {
      const response = await authService.login(userId, password)
      login(response.data)
      addToast(`Welcome back, ${response.data.username}! 👋`, 'success')
      navigate('/dashboard')
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Invalid username or password'
      setError(errorMsg)
      addToast(errorMsg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo" aria-hidden="true">
            🏨
          </div>
          <h1 className="login-title">NexStay</h1>
        </div>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="field-group">
            <label htmlFor="userId" className="field-label">
              User ID
            </label>
            <input
              type="text"
              className="field-input"
              id="userId"
              placeholder="Enter user ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>

          <div className="field-group">
            <label htmlFor="password" className="field-label">
              Password
            </label>
            <input
              type="password"
              className="field-input"
              id="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}


