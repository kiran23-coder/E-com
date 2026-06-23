import React, { useEffect, useState, useContext } from 'react'
import { useParams, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const OrderSuccessPage = () => {
  const { id } = useParams()
  const { user } = useContext(AuthContext)
  const [order, setOrder] = useState(null)

  useEffect(() => {
    fetch(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.json()).then(setOrder)
  }, [id])

  return (
    <div className="container py-16">
      <div className="order-success">
        <div className="success-icon">🎉</div>
        <h1>Order Placed Successfully!</h1>
        <p>Thank you for your purchase. Your order has been received and is being processed.</p>
        {order && (
          <div className="order-card">
            <h3>Order Details</h3>
            <div className="summary-row"><span>Order ID</span><span style={{ fontFamily: 'monospace', fontSize: 13 }}>#{order._id}</span></div>
            <div className="summary-row"><span>Status</span><span style={{ color: 'var(--success)', fontWeight: 700 }}>{order.status}</span></div>
            <div className="summary-row"><span>Payment</span><span>{order.paymentMethod}</span></div>
            <div className="summary-row"><span>Items</span><span>{order.orderItems?.length}</span></div>
            <div className="summary-row total"><span>Total Paid</span><span>${order.totalPrice?.toFixed(2)}</span></div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn btn-primary btn-lg">📦 Track Orders</Link>
          <Link to="/shop" className="btn btn-outline btn-lg">Continue Shopping</Link>
        </div>
      </div>
    </div>
  )
}

export default OrderSuccessPage
