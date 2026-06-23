import React, { useContext, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import { CartContext } from '../../context/CartContext'

const Header = () => {
  const { user, logout } = useContext(AuthContext)
  const { getItemsCount } = useContext(CartContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [theme, setTheme] = useState('light')
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(search.trim())}`)
      setSearch('')
    }
  }

  const handleLogout = () => {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link'

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">ShopX</Link>

        <nav className="nav-links" style={{ display: mobileOpen ? 'flex' : undefined }}>
          <Link className={isActive('/')} to="/">Home</Link>
          <Link className={isActive('/shop')} to="/shop">Shop</Link>
          <Link className={isActive('/about')} to="/about">About</Link>
          <Link className={isActive('/contact')} to="/contact">Contact</Link>
        </nav>

        <form className="search-bar" onSubmit={handleSearch}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products…"
          />
          <button type="submit">🔍</button>
        </form>

        <div className="nav-actions">
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle dark mode">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          <Link to="/wishlist" className="btn btn-ghost btn-icon" title="Wishlist">❤️</Link>

          <Link to="/cart" className="btn btn-ghost btn-icon cart-badge" title="Cart">
            🛒
            {getItemsCount() > 0 && <span className="badge">{getItemsCount()}</span>}
          </Link>

          {user ? (
            <div className="user-menu">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setDropdownOpen(o => !o)}
              >
                👤 {user.name.split(' ')[0]}
              </button>
              {dropdownOpen && (
                <div className="user-dropdown" onClick={() => setDropdownOpen(false)}>
                  <Link to="/profile">👤 My Profile</Link>
                  <Link to="/orders">📦 My Orders</Link>
                  <Link to="/wishlist">❤️ Wishlist</Link>
                  {user.role === 'admin' && <Link to="/admin">⚙️ Admin Panel</Link>}
                  <div className="separator" />
                  <button onClick={handleLogout}>🚪 Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}

          <button className="hamburger" onClick={() => setMobileOpen(o => !o)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
