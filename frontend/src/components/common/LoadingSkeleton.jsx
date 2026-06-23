import React from 'react'

export const LoadingSkeleton = ({ count = 8 }) => (
  <div className="products-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton-card">
        <div className="skeleton skeleton-img" />
        <div style={{ padding: '16px' }}>
          <div className="skeleton skeleton-text short" style={{ marginBottom: 8 }} />
          <div className="skeleton skeleton-text lg" style={{ marginBottom: 6 }} />
          <div className="skeleton skeleton-text" style={{ width: '80%', marginBottom: 12 }} />
          <div className="skeleton skeleton-text" style={{ width: '40%' }} />
        </div>
      </div>
    ))}
  </div>
)

export const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '40vh' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 40, marginBottom: 16, animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</div>
      <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
    </div>
  </div>
)
