import React, { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { CartContext } from '../context/CartContext'
import { toast } from '../components/ui/Toast'

const CheckoutPage = () => {
  const { user } = useContext(AuthContext)
  const { cartItems, getItemsPrice, getShippingPrice, getTaxPrice, getDiscountPrice, getTotalPrice, coupon, clearCart } = useContext(CartContext)
  const navigate = useNavigate()

  const defaultAddr = user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0]
  const [selectedAddr, setSelectedAddr] = useState(defaultAddr)
  const [newAddr, setNewAddr] = useState({ street: '', city: '', state: '', postalCode: '', country: '' })
  const [useNewAddr, setUseNewAddr] = useState(!defaultAddr)
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [loading, setLoading] = useState(false)

  const handlePlaceOrder = async () => {
    const addr = useNewAddr ? newAddr : selectedAddr
    if (!addr || !addr.street) { toast.error('Please provide a shipping address'); return }
    if (cartItems.length === 0) { toast.error('Your cart is empty'); return }

    setLoading(true)
    try {
      const orderItems = cartItems.map(item => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.discountPrice || item.product.price,
        image: item.product.images?.[0] || '',
        variant: item.variant
      }))

      const body = {
        orderItems,
        shippingAddress: addr,
        paymentMethod,
        itemsPrice: getItemsPrice(),
        taxPrice: getTaxPrice(),
        shippingPrice: getShippingPrice(),
        discountPrice: getDiscountPrice(),
        totalPrice: getTotalPrice(),
        couponCode: coupon?.code || null
      }

      const r = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(body)
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      clearCart()
      navigate(`/order-success/${d._id}`)
    } catch (err) {
      toast.error(err.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-8">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 28 }}>Checkout</h1>
      <div className="checkout-layout">
        <div>
          {/* Address */}
          <div className="checkout-step">
            <div className="step-header">
              <div className="step-num">1</div>
              <h3>Shipping Address</h3>
            </div>
            {user?.addresses?.length > 0 && (
              <div className="address-select-list" style={{ marginBottom: 16 }}>
                {user.addresses.map(addr => (
                  <div key={addr._id}
                    className={`address-option ${!useNewAddr && selectedAddr?._id === addr._id ? 'selected' : ''}`}
                    onClick={() => { setSelectedAddr(addr); setUseNewAddr(false) }}>
                    <strong>{addr.street}</strong>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                    </p>
                    {addr.isDefault && <span style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700 }}>Default</span>}
                  </div>
                ))}
                <div className={`address-option ${useNewAddr ? 'selected' : ''}`} onClick={() => setUseNewAddr(true)}>
                  + Use a new address
                </div>
              </div>
            )}
            {(useNewAddr || !user?.addresses?.length) && (
              <div style={{ display: 'grid', gap: 12 }}>
                {['street', 'city', 'state', 'postalCode', 'country'].map(f => (
                  <input key={f} className="form-input" placeholder={f.charAt(0).toUpperCase() + f.slice(1).replace(/([A-Z])/g, ' $1')}
                    value={newAddr[f]} onChange={e => setNewAddr(a => ({ ...a, [f]: e.target.value }))} />
                ))}
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="checkout-step">
            <div className="step-header">
              <div className="step-num">2</div>
              <h3>Payment Method</h3>
            </div>
            <div className="payment-options">
              {[
                { id: 'COD', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                { id: 'Card', label: 'Card / Online Payment', icon: '💳', desc: 'Simulated instant payment' },
              ].map(opt => (
                <div key={opt.id} className={`payment-option ${paymentMethod === opt.id ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod(opt.id)}>
                  <div className="radio-dot" />
                  <div className="icon">{opt.icon}</div>
                  <div>
                    <strong style={{ fontSize: 15 }}>{opt.label}</strong>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{opt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="cart-summary-card">
          <h3>Order Summary</h3>
          <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 16 }}>
            {cartItems.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
                <img src={item.product.images?.[0] || ''} alt=""
                  style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-muted)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{item.product.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>×{item.quantity}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  ${((item.product.discountPrice || item.product.price) * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
          <div className="summary-row"><span>Subtotal</span><span>${getItemsPrice().toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{getShippingPrice() === 0 ? 'FREE' : `$${getShippingPrice().toFixed(2)}`}</span></div>
          <div className="summary-row"><span>Tax</span><span>${getTaxPrice().toFixed(2)}</span></div>
          {coupon && <div className="summary-row discount"><span>Discount</span><span>−${getDiscountPrice().toFixed(2)}</span></div>}
          <div className="summary-row total"><span>Total</span><span>${getTotalPrice().toFixed(2)}</span></div>
          <button className="btn btn-primary btn-lg w-full" style={{ marginTop: 16 }}
            onClick={handlePlaceOrder} disabled={loading}>
            {loading ? 'Placing Order…' : `✓ Place Order · $${getTotalPrice().toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
