import React, { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { WishlistContext } from '../context/WishlistContext'
import { CartContext } from '../context/CartContext'
import { toast } from '../components/ui/Toast'

const WishlistPage = () => {
  const { wishlistItems, removeFromWishlist } = useContext(WishlistContext)
  const { addToCart } = useContext(CartContext)
  const navigate = useNavigate()

  const handleMoveToCart = async (product) => {
    await addToCart(product, 1)
    await removeFromWishlist(product._id)
    toast.success('Moved to cart!')
  }

  if (wishlistItems.length === 0) return (
    <div className="container py-16">
      <div className="empty-state">
        <div className="empty-icon">❤️</div>
        <h2>Your wishlist is empty</h2>
        <p>Save items you love to your wishlist.</p>
        <Link to="/shop" className="btn btn-primary btn-lg">Browse Products</Link>
      </div>
    </div>
  )

  return (
    <div className="container py-8">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 28 }}>My Wishlist ({wishlistItems.length})</h1>
      <div className="wishlist-grid">
        {wishlistItems.map(product => (
          <div key={product._id} className="product-card">
            <div className="product-img-wrap" onClick={() => navigate(`/product/${product._id}`)}>
              <img src={product.images?.[0] || 'https://via.placeholder.com/300'} alt={product.name} />
              <button className="wishlist-btn active" onClick={e => { e.stopPropagation(); removeFromWishlist(product._id); toast.info('Removed') }}>❤️</button>
            </div>
            <div className="product-info">
              <div className="product-name">{product.name}</div>
              <div className="product-pricing">
                <span className="price-current">${(product.discountPrice || product.price)?.toFixed(2)}</span>
                {product.discountPrice && <span className="price-original">${product.price?.toFixed(2)}</span>}
              </div>
              <div className="product-actions" style={{ marginTop: 12 }}>
                <button className="btn btn-primary" onClick={() => handleMoveToCart(product)}>🛒 Move to Cart</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default WishlistPage
