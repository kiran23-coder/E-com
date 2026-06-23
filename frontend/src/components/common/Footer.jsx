import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="logo" style={{fontSize:'22px'}}>ShopX</div>
          <p>Your premium destination for curated products across electronics, fashion, and home living. Quality meets convenience.</p>
        </div>
        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/shop">All Products</Link>
          <Link to="/shop?category=electronics">Electronics</Link>
          <Link to="/shop?category=fashion">Fashion</Link>
          <Link to="/shop?category=home-living">Home & Living</Link>
        </div>
        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/profile">My Profile</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div className="footer-col">
          <h4>Help</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/faq">FAQ</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ShopX. All rights reserved.</p>
        <p>Built with ❤️ using the MERN Stack</p>
      </div>
    </div>
  </footer>
)

export default Footer
