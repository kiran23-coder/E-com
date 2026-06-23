import React, { useEffect, useState, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const OrderDetailsPage = () => {
  const { id } = useParams()
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.json()).then(d => { setOrder(d); setLoading(false) })
  }, [id])

  if (loading) return <div className="container py-8" style={{ textAlign: 'center' }}>Loading…</div>
  if (!order) return <div className="container py-8"><div className="empty-state"><h2>Order not found</h2></div></div>

  return (
    <div className="container py-8">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')} style={{ marginBottom: 20 }}>← Back to Orders</button>
      <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 24 }}>Order #{order._id?.slice(-8).toUpperCase()}</h1>
      <div className="checkout-layout">
        <div>
          <div className="section-card">
            <h3>Order Items</h3>
            {order.orderItems?.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                <img src={item.image} alt={item.name} style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-muted)' }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600 }}>{item.name}</p>
                  {item.variant && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.variant.size} / {item.variant.color}</p>}
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                </div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>${(item.price * item.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div className="section-card">
            <h3>Shipping Address</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              {order.shippingAddress?.street}<br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}<br />
              {order.shippingAddress?.country}
            </p>
          </div>
        </div>
        <div className="cart-summary-card" style={{ position: 'sticky', top: 90 }}>
          <h3>Order Summary</h3>
          <div className="summary-row"><span>Status</span><span className={`order-status status-${order.status?.toLowerCase()}`}>{order.status}</span></div>
          <div className="summary-row"><span>Payment</span><span>{order.paymentMethod}</span></div>
          <div className="summary-row"><span>Paid</span><span>{order.isPaid ? `✅ ${new Date(order.paidAt).toLocaleDateString()}` : '⏳ Pending'}</span></div>
          <div className="summary-row"><span>Subtotal</span><span>${order.itemsPrice?.toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>${order.shippingPrice?.toFixed(2)}</span></div>
          <div className="summary-row"><span>Tax</span><span>${order.taxPrice?.toFixed(2)}</span></div>
          {order.discountPrice > 0 && <div className="summary-row discount"><span>Discount</span><span>−${order.discountPrice?.toFixed(2)}</span></div>}
          <div className="summary-row total"><span>Total</span><span>${order.totalPrice?.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailsPage
