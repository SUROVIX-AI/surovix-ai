
import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function AdminDashboard() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [session, setSession] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadAnalytics(currentSession) {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/analytics',
        {
          headers: {
            Authorization: `Bearer ${currentSession.access_token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Access denied')
      }

      setAnalytics(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setSession(data.session)
        loadAnalytics(data.session)
      }
    })
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      setSession(data.session)
      await loadAnalytics(data.session)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setSession(null)
    setAnalytics(null)
    setPassword('')
    setError('')
  }

  if (!session) {
    return (
      <div className="admin-container">
        <h2>SUROVIX AI Admin Login</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Admin Login'}
          </button>
        </form>

        {error && <p>{error}</p>}
      </div>
    )
  }

  return (
    <div className="admin-container">
      <h2>SUROVIX AI Admin Dashboard</h2>

      <button onClick={handleLogout}>Logout</button>

      {loading && <p>Loading analytics...</p>}
      {error && <p>{error}</p>}

      {analytics && (
        <>
          <div className="admin-stats">
            <div>
              <h3>Total Visitors</h3>
              <p>{analytics.totalVisitors}</p>
            </div>

            <div>
              <h3>Total AI Requests</h3>
              <p>{analytics.totalAIRequests}</p>
            </div>
          </div>

          <div className="admin-section">
  <h3>Popular Tools</h3>

  <div className="admin-detail-grid">
    {Object.entries(analytics.popularTools).map(([name, count]) => (
      <div className="admin-detail-card" key={name}>
        <span>{name}</span>
        <strong>{count}</strong>
        <small>AI Requests</small>
      </div>
    ))}
  </div>
</div>

<div className="admin-section">
  <h3>Traffic Sources</h3>

  <div className="admin-detail-grid">
    {Object.entries(analytics.trafficSources).map(([name, count]) => (
      <div className="admin-detail-card" key={name}>
        <span>{name}</span>
        <strong>{count}</strong>
        <small>Visits</small>
      </div>
    ))}
  </div>
</div>
        </>
      )}
    </div>
  )
}
