import React, { useEffect, useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { toast } from '../components/ui/Toast'

const statusClass = (s) => `order-status status-${s.toLowerCase()}`

const OrderHistoryPage = () => {
  const { user } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/orders/my-orders', { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.json()).then(d => { setOrders(Array.isArray(d) ? d : []); setLoading(false) })
  }, [])

  const handleCancel = async (orderId) => {
    if (!confirm('Cancel this order?')) return
    try {
      const r = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PUT', headers: { Authorization: `Bearer ${user.token}` }
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      setOrders(prev => prev.map(o => o._id === orderId ? d : o))
      toast.success('Order cancelled')
    } catch (err) { toast.error(err.message) }
  }

  if (loading) return <div className="container py-8" style={{ textAlign: 'center' }}>Loading orders…</div>

  return (
    <div className="container py-8">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 28 }}>My Orders</h1>
      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h2>No orders yet</h2>
          <p>Start shopping to see your orders here.</p>
          <Link to="/shop" className="btn btn-primary btn-lg">Shop Now</Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order._id} className="order-card-item">
              <div className="order-card-header">
                <div>
                  <div className="order-id">Order #{order._id.slice(-8).toUpperCase()}</div>
                  <div className="order-date">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
                <span className={statusClass(order.status)}>{order.status}</span>
              </div>
              <div className="order-card-body">
                <div className="order-items-preview">
                  {order.orderItems?.slice(0, 4).map((item, i) => (
                    <div key={i} className="order-thumb">
                      <img src={item.image || 'https://via.placeholder.com/56'} alt={item.name} />
                    </div>
                  ))}
                  {order.orderItems?.length > 4 && (
                    <div className="order-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-muted)', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                      +{order.orderItems.length - 4}
                    </div>
                  )}
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 10 }}>
                  {order.orderItems?.length} item{order.orderItems?.length !== 1 ? 's' : ''} · {order.paymentMethod} · {order.isPaid ? '✅ Paid' : '⏳ Pending'}
                </p>
              </div>
              <div className="order-card-footer">
                <span className="order-total">${order.totalPrice?.toFixed(2)}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/orders/${order._id}`)}>View Details</button>
                  {(order.status === 'Pending' || order.status === 'Processing') && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order._id)}>Cancel</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrderHistoryPage
