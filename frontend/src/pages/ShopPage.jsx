import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import { LoadingSkeleton } from '../components/common/LoadingSkeleton'

const useQuery = () => new URLSearchParams(useLocation().search)

const ShopPage = () => {
  const query = useQuery()
  const navigate = useNavigate()
  const location = useLocation()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)

  const [filters, setFilters] = useState({
    keyword: query.get('keyword') || '',
    category: query.get('category') || '',
    minPrice: query.get('minPrice') || '',
    maxPrice: query.get('maxPrice') || '',
    sortBy: query.get('sortBy') || 'newest',
  })

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.filter(c => !c.parentCategory)))
  }, [])

  useEffect(() => {
    const kw = query.get('keyword') || ''
    setFilters(f => ({ ...f, keyword: kw }))
  }, [location.search])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.keyword) params.set('keyword', filters.keyword)
      if (filters.category) params.set('category', filters.category)
      if (filters.minPrice) params.set('minPrice', filters.minPrice)
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
      if (filters.sortBy) params.set('sortBy', filters.sortBy)
      params.set('pageNumber', page)
      params.set('pageSize', 12)

      try {
        const r = await fetch(`/api/products?${params}`)
        const d = await r.json()
        setProducts(d.products || [])
        setPages(d.pages || 1)
        setTotal(d.total || 0)
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [filters, page])

  const handleFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }))
    setPage(1)
  }

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'priceAsc', label: 'Price: Low to High' },
    { value: 'priceDesc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Best Rated' },
  ]

  return (
    <div className="container py-8">
      <div className="shop-layout">
        {/* Sidebar Filters */}
        <aside className="filter-panel">
          <h3>Filters</h3>
          <div className="filter-section">
            <h4>Categories</h4>
            <div className="filter-chip-wrap">
              <button className={`filter-chip ${!filters.category ? 'active' : ''}`}
                onClick={() => handleFilter('category', '')}>All</button>
              {categories.map(c => (
                <button key={c._id}
                  className={`filter-chip ${filters.category === c.slug ? 'active' : ''}`}
                  onClick={() => handleFilter('category', c.slug)}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-section">
            <h4>Price Range</h4>
            <div className="price-range">
              <input className="form-input" type="number" placeholder="Min $"
                value={filters.minPrice}
                onChange={e => handleFilter('minPrice', e.target.value)} />
              <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>–</span>
              <input className="form-input" type="number" placeholder="Max $"
                value={filters.maxPrice}
                onChange={e => handleFilter('maxPrice', e.target.value)} />
            </div>
          </div>
          <button className="btn btn-outline w-full" onClick={() => { setFilters({ keyword: '', category: '', minPrice: '', maxPrice: '', sortBy: 'newest' }); setPage(1) }}>
            Clear Filters
          </button>
        </aside>

        {/* Products */}
        <div>
          <div className="shop-header">
            <p className="result-count">
              {loading ? 'Loading…' : `${total} product${total !== 1 ? 's' : ''} found`}
            </p>
            <select className="sort-select" value={filters.sortBy}
              onChange={e => handleFilter('sortBy', e.target.value)}>
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {loading ? (
            <LoadingSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h2>No products found</h2>
              <p>Try adjusting your filters or search query.</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="page-btn" disabled={page === pages} onClick={() => setPage(p => p + 1)}>→</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ShopPage
