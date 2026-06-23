import React, { useEffect, useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { toast } from '../components/ui/Toast'

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

const AdminOrders = () => {
  const { user } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const loadOrders = () => {
    fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.json()).then(d => { setOrders(Array.isArray(d) ? d : []); setLoading(false) })
  }

  useEffect(() => { loadOrders() }, [])

  const handleStatusChange = async (orderId, status) => {
    try {
      const r = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ status })
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      setOrders(prev => prev.map(o => o._id === orderId ? d : o))
      toast.success(`Status updated to ${status}`)
    } catch (err) { toast.error(err.message) }
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  return (
    <div>
      <div className="admin-topbar">
        <h1 className="admin-title">Orders ({orders.length})</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', ...STATUS_OPTIONS].map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(s)}>{s.charAt(0).toUpperCase() + s.slice(1)}</button>
          ))}
        </div>
      </div>
      {loading ? <p>Loading…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>#{order._id.slice(-8).toUpperCase()}</td>
                  <td><strong>{order.user?.name}</strong><br /><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.user?.email}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td><strong>${order.totalPrice?.toFixed(2)}</strong></td>
                  <td>{order.paymentMethod} {order.isPaid ? '✅' : '⏳'}</td>
                  <td><span className={`order-status status-${order.status?.toLowerCase()}`}>{order.status}</span></td>
                  <td>
                    <select className="sort-select" style={{ padding: '6px 32px 6px 10px', fontSize: 13 }}
                      value={order.status}
                      onChange={e => handleStatusChange(order._id, e.target.value)}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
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

export default AdminOrders
