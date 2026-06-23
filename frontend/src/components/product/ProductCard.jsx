import React, { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartContext } from '../../context/CartContext'
import { WishlistContext } from '../../context/WishlistContext'
import { toast } from '../ui/Toast'

const stars = (rating) => {
  const full = Math.round(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}

const discount = (price, disc) => {
  if (!disc || disc >= price) return null
  return Math.round(((price - disc) / price) * 100)
}

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext)
  const { addToWishlist, removeFromWishlist, isInWishlist } = useContext(WishlistContext)
  const navigate = useNavigate()
  const inWish = isInWishlist(product._id)
  const pct = discount(product.price, product.discountPrice)

  const handleAddToCart = async (e) => {
    e.stopPropagation()
    await addToCart(product, 1)
    toast.success(`${product.name} added to cart!`)
  }

  const handleWishlist = async (e) => {
    e.stopPropagation()
    if (inWish) {
      await removeFromWishlist(product._id)
      toast.info('Removed from wishlist')
    } else {
      await addToWishlist(product)
      toast.success('Added to wishlist!')
    }
  }

  return (
    <div className="product-card" onClick={() => navigate(`/product/${product._id}`)}>
      <div className="product-img-wrap">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/400x400?text=No+Image'}
          alt={product.name}
          loading="lazy"
        />
        {pct && <span className="product-badge">{pct}% OFF</span>}
        {product.isFeatured && !pct && <span className="product-badge featured">Featured</span>}
        <button
          className={`wishlist-btn ${inWish ? 'active' : ''}`}
          onClick={handleWishlist}
          title={inWish ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {inWish ? '❤️' : '🤍'}
        </button>
      </div>
      <div className="product-info">
        <div className="product-brand">{product.brand}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-rating">
          <span className="stars">{stars(product.rating)}</span>
          <span>({product.numReviews})</span>
        </div>
        <div className="product-pricing">
          <span className="price-current">
            ${(product.discountPrice || product.price).toFixed(2)}
          </span>
          {product.discountPrice && (
            <span className="price-original">${product.price.toFixed(2)}</span>
          )}
          {pct && <span className="price-discount">{pct}%</span>}
        </div>
        <div className="product-actions">
          <button className="btn btn-primary" onClick={handleAddToCart}
            disabled={product.stock === 0}>
            {product.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
