import React, { useEffect, useState, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { WishlistContext } from '../context/WishlistContext'
import { AuthContext } from '../context/AuthContext'
import ProductCard from '../components/product/ProductCard'
import { toast } from '../components/ui/Toast'
import { PageLoader } from '../components/common/LoadingSkeleton'

const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r))

const ProductDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)
  const { addToCart } = useContext(CartContext)
  const { addToWishlist, removeFromWishlist, isInWishlist } = useContext(WishlistContext)

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [qty, setQty] = useState(1)

  // Review form
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitLoading, setSubmitLoading] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    const load = async () => {
      setLoading(true)
      try {
        const [pRes, revRes, relRes] = await Promise.all([
          fetch(`/api/products/${id}`),
          fetch(`/api/reviews/product/${id}`),
          fetch(`/api/products/related/${id}`)
        ])
        const pData = await pRes.json()
        const revData = await revRes.json()
        const relData = await relRes.json()
        setProduct(pData)
        setReviews(revData)
        setRelated(relData)
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [id])

  const getVariant = () => {
    if (!product || !product.variants?.length) return null
    return product.variants.find(v =>
      (!selectedSize || v.size === selectedSize) &&
      (!selectedColor || v.color === selectedColor)
    ) || null
  }

  const handleAddToCart = async () => {
    const variant = getVariant()
    if (product.variants?.length > 0 && (!selectedSize && !selectedColor)) {
      toast.error('Please select a variant first')
      return
    }
    await addToCart(product, qty, variant ? { size: variant.size, color: variant.color } : null)
    toast.success(`${product.name} added to cart!`)
  }

  const handleWishlist = async () => {
    if (isInWishlist(product._id)) {
      await removeFromWishlist(product._id)
      toast.info('Removed from wishlist')
    } else {
      await addToWishlist(product)
      toast.success('Added to wishlist!')
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    if (rating === 0) { toast.error('Please select a star rating'); return }
    setSubmitLoading(true)
    try {
      const r = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ productId: id, rating, comment })
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      setReviews(prev => [d.review, ...prev])
      setRating(0); setComment('')
      toast.success('Review submitted!')
    } catch (err) { toast.error(err.message) }
    finally { setSubmitLoading(false) }
  }

  if (loading) return <div className="container py-8"><PageLoader /></div>
  if (!product) return <div className="container py-8"><div className="empty-state"><div className="empty-icon">❌</div><h2>Product not found</h2></div></div>

  const sizes = [...new Set(product.variants?.map(v => v.size).filter(Boolean))]
  const colors = [...new Set(product.variants?.map(v => v.color).filter(Boolean))]
  const variant = getVariant()
  const inStock = variant ? variant.stock > 0 : product.stock > 0

  // Review stats
  const totalRev = reviews.length
  const avgRating = totalRev > 0 ? reviews.reduce((a, r) => a + r.rating, 0) / totalRev : 0
  const starCounts = [5, 4, 3, 2, 1].map(s => ({ star: s, count: reviews.filter(r => r.rating === s).length }))

  return (
    <div className="container py-8">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>← Back</button>

      <div className="product-detail">
        {/* Gallery */}
        <div className="product-gallery">
          <div className="gallery-main">
            <img src={product.images?.[activeImg] || 'https://via.placeholder.com/600'} alt={product.name} />
          </div>
          {product.images?.length > 1 && (
            <div className="gallery-thumbs">
              {product.images.map((img, i) => (
                <div key={i} className={`gallery-thumb ${i === activeImg ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                  <img src={img} alt="" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="product-detail-info">
          <div className="product-detail-brand">{product.brand}</div>
          <h1 className="product-detail-name">{product.name}</h1>

          <div className="product-detail-rating">
            <span className="stars" style={{ fontSize: 20 }}>{stars(product.rating)}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {product.rating.toFixed(1)} ({product.numReviews} reviews)
            </span>
          </div>

          <div className="product-detail-price">
            <span className="price-main">${(product.discountPrice || product.price).toFixed(2)}</span>
            {product.discountPrice && (
              <span className="price-old">${product.price.toFixed(2)}</span>
            )}
          </div>

          <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: 15 }}>{product.description}</p>

          {/* Sizes */}
          {sizes.length > 0 && (
            <div className="variant-section">
              <h4>Size: <strong>{selectedSize || 'Select'}</strong></h4>
              <div className="variant-chips">
                {sizes.map(s => (
                  <button key={s} className={`variant-chip ${selectedSize === s ? 'active' : ''}`}
                    onClick={() => setSelectedSize(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {colors.length > 0 && (
            <div className="variant-section">
              <h4>Color: <strong>{selectedColor || 'Select'}</strong></h4>
              <div className="variant-chips">
                {colors.map(c => (
                  <button key={c} className={`variant-chip ${selectedColor === c ? 'active' : ''}`}
                    onClick={() => setSelectedColor(c)}>{c}</button>
                ))}
              </div>
            </div>
          )}

          {/* Qty */}
          <div style={{ marginTop: 20 }}>
            <h4 style={{ marginBottom: 10, fontSize: 14, fontWeight: 600 }}>Quantity</h4>
            <div className="qty-control">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => q + 1)}>+</button>
            </div>
          </div>

          {/* Actions */}
          <div className="detail-actions">
            <button className="btn btn-primary btn-lg" onClick={handleAddToCart} disabled={!inStock}>
              {inStock ? '🛒 Add to Cart' : 'Out of Stock'}
            </button>
            <button className="btn btn-outline btn-lg" onClick={handleWishlist}>
              {isInWishlist(product._id) ? '❤️ Wishlisted' : '🤍 Wishlist'}
            </button>
          </div>

          {inStock && (
            <button className="btn btn-danger btn-lg w-full" style={{ marginTop: 8 }}
              onClick={() => { handleAddToCart(); navigate('/cart') }}>
              ⚡ Buy Now
            </button>
          )}

          <div className="product-meta">
            <p><strong>Category:</strong> {product.category?.name}</p>
            {product.subcategory && <p><strong>Subcategory:</strong> {product.subcategory}</p>}
            <p><strong>Stock:</strong> {inStock ? `${variant?.stock ?? product.stock} available` : 'Out of stock'}</p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="reviews-section">
        <h2>Customer Reviews</h2>

        {/* Summary */}
        <div className="review-summary">
          <div className="review-avg">
            <div className="avg-num">{avgRating.toFixed(1)}</div>
            <div className="avg-stars">{stars(avgRating)}</div>
            <div className="avg-count">{totalRev} reviews</div>
          </div>
          <div className="review-bars">
            {starCounts.map(({ star, count }) => (
              <div key={star} className="review-bar-row">
                <span>{star}★</span>
                <div className="review-bar">
                  <div className="review-bar-fill" style={{ width: totalRev ? `${(count / totalRev) * 100}%` : '0%' }} />
                </div>
                <span>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Write Review */}
        {user && (
          <div className="review-form">
            <h3>Write a Review</h3>
            <form onSubmit={handleSubmitReview}>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map(s => (
                  <span key={s}
                    className={s <= (hoverRating || rating) ? 'active' : ''}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(s)}>★</span>
                ))}
              </div>
              <div className="form-group">
                <textarea className="form-input" rows={4} placeholder="Share your experience…"
                  value={comment} onChange={e => setComment(e.target.value)} required
                  style={{ resize: 'vertical' }} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: 12 }} disabled={submitLoading}>
                {submitLoading ? 'Submitting…' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {/* Review List */}
        {reviews.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <div className="empty-icon">💬</div>
            <h2>No reviews yet</h2>
            <p>Be the first to review this product!</p>
          </div>
        ) : (
          reviews.map(r => (
            <div key={r._id} className="review-card">
              <div className="review-header">
                <div className="reviewer-info">
                  <h4>{r.name}</h4>
                  <div className="review-date">{new Date(r.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="stars">{stars(r.rating)}</span>
                  {r.isVerifiedPurchase && <span className="verified-badge">✓ Verified Purchase</span>}
                </div>
              </div>
              <p className="review-text">{r.comment}</p>
            </div>
          ))
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div style={{ marginTop: 60 }}>
          <div className="section-header">
            <h2>You Might Also Like</h2>
          </div>
          <div className="products-grid">
            {related.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductDetailsPage
