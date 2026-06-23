import React from 'react'
import { Link } from 'react-router-dom'

const AboutPage = () => (
  <>
    <div className="page-hero">
      <div className="container">
        <h1>About ShopX</h1>
        <p>We're on a mission to make premium shopping accessible, simple, and delightful for everyone.</p>
      </div>
    </div>
    <div className="container py-16">
      <div className="grid-2" style={{ gap: 60, alignItems: 'center', marginBottom: 60 }}>
        <div>
          <h2 style={{ fontSize: 34, fontWeight: 800, marginBottom: 16, letterSpacing: -1 }}>Our Story</h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.9, marginBottom: 16 }}>
            Founded in 2024, ShopX was born out of a simple frustration: shopping online shouldn't require 12 tabs, 3 apps, and a PhD in price comparison. We set out to build the shopping experience we always wanted.
          </p>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.9, marginBottom: 24 }}>
            Today we serve over 200,000 customers across the country, offering curated products in electronics, fashion, and home living — all backed by our quality guarantee and world-class customer service.
          </p>
          <Link to="/shop" className="btn btn-primary">Shop Now →</Link>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #6c63ff22, #ff6b6b22)', borderRadius: 'var(--radius-xl)', padding: '60px 40px', textAlign: 'center' }}>
          <div style={{ fontSize: 72 }}>🛍️</div>
          <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[['50K+','Products'],['200K+','Customers'],['4.9★','Rating'],['30','Day Returns']].map(([v,l]) => (
              <div key={l} style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '20px 16px' }}>
                <div style={{ fontSize: 28, fontWeight: 900 }}>{v}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section-header text-center">
        <h2>Our Values</h2>
        <p>Everything we do is guided by these core principles</p>
      </div>
      <div className="about-values">
        {[
          { icon: '💎', title: 'Quality First', desc: 'Every product is vetted for quality. We partner with trusted brands and manufacturers only.' },
          { icon: '❤️', title: 'Customer Love', desc: 'Our customers are at the center of every decision. Your satisfaction is our ultimate goal.' },
          { icon: '🌱', title: 'Sustainability', desc: 'We\'re committed to eco-friendly packaging and working with sustainable supply chains.' },
          { icon: '🔐', title: 'Trust & Safety', desc: 'Bank-grade security for payments and strict privacy protections for your data.' },
        ].map(v => (
          <div key={v.title} className="value-card">
            <div className="value-icon">{v.icon}</div>
            <h3>{v.title}</h3>
            <p>{v.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </>
)

export default AboutPage
