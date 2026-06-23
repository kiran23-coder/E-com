import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { toast } from '../components/ui/Toast'

const CartPage = () => {
  const { cartItems, updateCartQty, removeFromCart, applyCouponCode, coupon, couponError,
    getItemsPrice, getShippingPrice, getTaxPrice, getDiscountPrice, getTotalPrice } = useContext(CartContext)
  const navigate = useNavigate()
  const [couponCode, setCouponCode] = useState('')

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    await applyCouponCode(couponCode.trim())
    if (!couponError) toast.success('Coupon applied!')
  }

  if (cartItems.length === 0) return (
    <div className="container py-16">
      <div className="empty-state">
        <div className="empty-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="btn btn-primary btn-lg">Start Shopping</Link>
      </div>
    </div>
  )

  return (
    <div className="container py-8">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 28 }}>Shopping Cart ({cartItems.length})</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map((item, idx) => {
            const product = item.product
            const price = product.discountPrice || product.price || 0
            return (
              <div key={idx} className="cart-item">
                <div className="cart-item-img" onClick={() => navigate(`/product/${product._id}`)}>
                  <img src={product.images?.[0] || 'https://via.placeholder.com/100'} alt={product.name} />
                </div>
                <div className="cart-item-info">
                  <h4 onClick={() => navigate(`/product/${product._id}`)} style={{ cursor: 'pointer' }}>{product.name}</h4>
                  {item.variant && (
                    <div className="variant-tag">
                      {item.variant.size && `Size: ${item.variant.size}`}
                      {item.variant.size && item.variant.color && ' · '}
                      {item.variant.color && `Color: ${item.variant.color}`}
                    </div>
                  )}
                  <div className="cart-item-footer">
                    <div className="qty-control">
                      <button onClick={() => updateCartQty(product._id, Math.max(1, item.quantity - 1), item.variant)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateCartQty(product._id, item.quantity + 1, item.variant)}>+</button>
                    </div>
                    <div className="cart-item-price">${(price * item.quantity).toFixed(2)}</div>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}
                      onClick={() => { removeFromCart(product._id, item.variant); toast.info('Item removed') }}>
                      🗑️ Remove
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Summary */}
        <div className="cart-summary-card">
          <h3>Order Summary</h3>

          {getShippingPrice() === 0 && getItemsPrice() > 0 && (
            <div className="free-ship-notice">🎉 You qualify for free shipping!</div>
          )}
          {getShippingPrice() > 0 && (
            <div className="free-ship-notice" style={{ color: 'var(--text-muted)', background: 'var(--bg-muted)' }}>
              Add ${(100 - getItemsPrice()).toFixed(2)} more for free shipping
            </div>
          )}

          <div className="summary-row"><span>Subtotal</span><span>${getItemsPrice().toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{getShippingPrice() === 0 ? 'FREE' : `$${getShippingPrice().toFixed(2)}`}</span></div>
          <div className="summary-row"><span>Tax (8%)</span><span>${getTaxPrice().toFixed(2)}</span></div>
          {coupon && <div className="summary-row discount"><span>Discount ({coupon.code})</span><span>−${getDiscountPrice().toFixed(2)}</span></div>}
          <div className="summary-row total"><span>Total</span><span>${getTotalPrice().toFixed(2)}</span></div>

          {/* Coupon */}
          <div className="coupon-input">
            <input className="form-input" placeholder="Coupon code…"
              value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
            <button className="btn btn-outline" onClick={handleApplyCoupon}>Apply</button>
          </div>
          {couponError && <p className="form-error">{couponError}</p>}
          {coupon && <p style={{ color: 'var(--success)', fontSize: 13 }}>✓ Coupon "{coupon.code}" applied!</p>}

          <button className="btn btn-primary btn-lg w-full" style={{ marginTop: 8 }}
            onClick={() => navigate('/checkout')}>
            Proceed to Checkout →
          </button>
          <Link to="/shop" className="btn btn-ghost w-full" style={{ marginTop: 8, justifyContent: 'center' }}>
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CartPage
