import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'

const AdminLayout = () => {
  const { pathname } = useLocation()
  const isActive = (path) => pathname === path || pathname.startsWith(path + '/') ? 'sidebar-link active' : 'sidebar-link'

  return (
    <div className="admin-wrap">
      <aside className="sidebar">
        <div className="sidebar-logo">⚙️ ShopX Admin</div>
        <nav className="sidebar-nav">
          <div className="sidebar-section">Overview</div>
          <Link className={isActive('/admin')} to="/admin"><span className="icon">📊</span> Dashboard</Link>
          <div className="sidebar-section">Catalog</div>
          <Link className={isActive('/admin/products')} to="/admin/products"><span className="icon">📦</span> Products</Link>
          <div className="sidebar-section">Commerce</div>
          <Link className={isActive('/admin/orders')} to="/admin/orders"><span className="icon">🧾</span> Orders</Link>
          <div className="sidebar-section">Users</div>
          <Link className={isActive('/admin/users')} to="/admin/users"><span className="icon">👥</span> Users</Link>
          <div className="sidebar-section">Store</div>
          <Link className="sidebar-link" to="/"><span className="icon">🛍️</span> View Store</Link>
        </nav>
      </aside>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
