import React, { useEffect, useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

const AdminDashboard = () => {
  const { user } = useContext(AuthContext)
  const [summary, setSummary] = useState(null)
  const [analytics, setAnalytics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const headers = { Authorization: `Bearer ${user.token}` }
    Promise.all([
      fetch('/api/admin/dashboard-summary', { headers }).then(r => r.json()),
      fetch('/api/admin/sales-analytics', { headers }).then(r => r.json()),
    ]).then(([s, a]) => {
      setSummary(s)
      setAnalytics(a)
      setLoading(false)
    })
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}>Loading dashboard…</div>

  const maxSales = analytics.length ? Math.max(...analytics.map(a => a.sales)) : 1

  const cards = [
    { icon: '👥', label: 'Total Users', value: summary?.summary?.totalUsers ?? 0, color: '#6c63ff' },
    { icon: '📦', label: 'Total Products', value: summary?.summary?.totalProducts ?? 0, color: '#38bdf8' },
    { icon: '🧾', label: 'Total Orders', value: summary?.summary?.totalOrdersCount ?? 0, color: '#fbbf24' },
    { icon: '💰', label: 'Revenue', value: `$${(summary?.summary?.totalRevenue ?? 0).toFixed(2)}`, color: '#4ade80' },
  ]

  return (
    <div>
      <div className="admin-topbar">
        <h1 className="admin-title">Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="summary-cards">
        {cards.map(c => (
          <div key={c.label} className="summary-card">
            <div className="summary-icon">{c.icon}</div>
            <div className="summary-value" style={{ color: c.color }}>{c.value}</div>
            <div className="summary-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      {analytics.length > 0 && (
        <div className="chart-card">
          <h3>Monthly Revenue</h3>
          <div className="bar-chart">
            {analytics.slice(-12).map(a => (
              <div key={a._id} className="bar-col">
                <div className="bar-val">${(a.sales / 1000).toFixed(1)}k</div>
                <div className="bar" style={{ height: `${(a.sales / maxSales) * 140}px` }} />
                <div className="bar-label">{a._id}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Low Stock Alert */}
      {summary?.lowStockProducts?.length > 0 && (
        <div className="chart-card">
          <h3 style={{ color: 'var(--warning)' }}>⚠️ Low Stock Alert</h3>
          <table className="admin-table" style={{ marginTop: 12 }}>
            <thead><tr><th>Product</th><th>Brand</th><th>Stock</th><th>Price</th></tr></thead>
            <tbody>
              {summary.lowStockProducts.map(p => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{p.brand}</td>
                  <td><span style={{ color: p.stock < 3 ? 'var(--danger)' : 'var(--warning)', fontWeight: 700 }}>{p.stock}</span></td>
                  <td>${p.price?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
