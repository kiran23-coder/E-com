import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import { LoadingSkeleton } from '../components/common/LoadingSkeleton'

const HomePage = () => {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [newsletter, setNewsletter] = useState('')
  const [newsletterDone, setNewsletterDone] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [fRes, cRes] = await Promise.all([
          fetch('/api/products/featured'),
          fetch('/api/categories')
        ])
        const fData = await fRes.json()
        const cData = await cRes.json()
        setFeatured(fData)
        setCategories(cData.filter(c => !c.parentCategory))
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const handleNewsletter = (e) => {
    e.preventDefault()
    setNewsletterDone(true)
  }

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <span className="hero-tag">✨ New Season, New Arrivals</span>
            <h1 className="hero-title">
              Shop Smarter.<br />
              Live <span className="gradient-text">Better.</span>
            </h1>
            <p className="hero-desc">
              Discover thousands of premium products in electronics, fashion, and home living—all curated for your lifestyle.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-lg">Shop Now →</Link>
              <Link to="/about" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>Learn More</Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><div className="value">50K+</div><div className="label">Products</div></div>
              <div className="hero-stat"><div className="value">200K+</div><div className="label">Happy Customers</div></div>
              <div className="hero-stat"><div className="value">4.9★</div><div className="label">Average Rating</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      {categories.length > 0 && (
        <section className="py-16">
          <div className="container">
            <div className="section-header">
              <h2>Shop by Category</h2>
              <p>Find exactly what you're looking for</p>
            </div>
            <div className="grid-3">
              {categories.slice(0, 3).map(cat => (
                <Link key={cat._id} to={`/shop?category=${cat.slug}`}
                  style={{
                    display: 'block', background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)', padding: '32px', textAlign: 'center',
                    transition: 'var(--trans-base)', cursor: 'pointer'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'var(--primary)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = 'var(--border)' }}
                >
                  <div style={{ fontSize: 48, marginBottom: 12 }}>
                    {cat.slug === 'electronics' ? '⚡' : cat.slug === 'fashion' ? '👗' : '🏠'}
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{cat.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{cat.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ── */}
      <section className="py-16" style={{ background: 'var(--bg-muted)' }}>
        <div className="container">
          <div className="section-header flex">
            <div>
              <h2>Featured Products</h2>
              <p>Hand-picked items just for you</p>
            </div>
            <Link to="/shop" className="btn btn-outline">View All →</Link>
          </div>
          {loading ? (
            <LoadingSkeleton count={4} />
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📦</div>
              <h2>No featured products yet</h2>
              <p>Check back soon for amazing deals</p>
            </div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Why Choose Us ── */}
      <section className="py-16">
        <div className="container">
          <div className="section-header text-center">
            <h2>Why Choose ShopX?</h2>
            <p>We go beyond transactions to deliver real value</p>
          </div>
          <div className="about-values">
            {[
              { icon: '🚀', title: 'Fast Delivery', desc: 'Orders shipped within 24 hours. Free shipping on all orders above $100.' },
              { icon: '🔒', title: 'Secure Payments', desc: 'All transactions encrypted with industry-standard SSL security.' },
              { icon: '♻️', title: 'Easy Returns', desc: '30-day hassle-free return policy. No questions asked.' },
              { icon: '⭐', title: 'Top Quality', desc: 'Every product is verified and quality-checked before listing.' },
            ].map(f => (
              <div key={f.title} className="value-card">
                <div className="value-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ── */}
      <div className="container">
        <div className="newsletter-section">
          <h2>Stay in the Loop</h2>
          <p>Get exclusive deals, new arrivals, and insider tips delivered to your inbox.</p>
          {newsletterDone ? (
            <p style={{ background: 'rgba(255,255,255,.2)', padding: '14px 28px', borderRadius: 'var(--radius-full)', display: 'inline-block', fontWeight: 600 }}>
              🎉 Thank you! You're subscribed.
            </p>
          ) : (
            <form className="newsletter-form" onSubmit={handleNewsletter}>
              <input
                type="email" placeholder="Enter your email address…" required
                value={newsletter} onChange={e => setNewsletter(e.target.value)}
              />
              <button type="submit">Subscribe</button>
            </form>
          )}
        </div>
      </div>
    </>
  )
}

export default HomePage
