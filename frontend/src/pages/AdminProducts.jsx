import React, { useEffect, useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import Modal from '../components/ui/Modal'
import { toast } from '../components/ui/Toast'

const AdminProducts = () => {
  const { user } = useContext(AuthContext)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', price: '', discountPrice: '', description: '', category: '', brand: '', images: '', isFeatured: false, isActive: true })

  const loadProducts = async () => {
    const r = await fetch('/api/products?pageSize=100', { headers: { Authorization: `Bearer ${user.token}` } })
    const d = await r.json()
    setProducts(d.products || [])
    setLoading(false)
  }

  useEffect(() => {
    loadProducts()
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.filter(c => !c.parentCategory)))
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', price: '', discountPrice: '', description: '', category: '', brand: '', images: '', isFeatured: false, isActive: true })
    setModal(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({ name: p.name, price: p.price, discountPrice: p.discountPrice || '', description: p.description, category: p.category?._id || '', brand: p.brand, images: p.images?.join(', ') || '', isFeatured: p.isFeatured, isActive: p.isActive })
    setModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = { ...form, price: Number(form.price), discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined, images: form.images.split(',').map(s => s.trim()).filter(Boolean) }
    const url = editing ? `/api/products/${editing._id}` : '/api/products'
    const method = editing ? 'PUT' : 'POST'
    try {
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` }, body: JSON.stringify(payload) })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      toast.success(editing ? 'Product updated!' : 'Product created!')
      setModal(false)
      loadProducts()
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    try {
      const r = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${user.token}` } })
      if (r.ok) { toast.success('Product deleted'); loadProducts() }
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div>
      <div className="admin-topbar">
        <h1 className="admin-title">Products</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>
      {loading ? <p>Loading…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Image</th><th>Name</th><th>Brand</th><th>Price</th><th>Stock</th><th>Featured</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td><img className="table-img" src={p.images?.[0] || 'https://via.placeholder.com/48'} alt="" /></td>
                  <td><strong>{p.name}</strong><br /><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.category?.name}</span></td>
                  <td>{p.brand}</td>
                  <td>${p.price?.toFixed(2)}{p.discountPrice ? <><br /><span style={{ fontSize: 12, color: 'var(--success)' }}>${p.discountPrice.toFixed(2)}</span></> : null}</td>
                  <td><span style={{ color: p.stock < 5 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>{p.stock}</span></td>
                  <td>{p.isFeatured ? '⭐' : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Product' : 'Add Product'}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[['name','Product Name'],['brand','Brand'],['price','Price'],['discountPrice','Discount Price (optional)'],['description','Description'],['images','Image URLs (comma-separated)']].map(([key, label]) => (
            <div key={key} className="form-group">
              <label className="form-label">{label}</label>
              {key === 'description'
                ? <textarea className="form-input" rows={3} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                : <input className="form-input" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} required={key !== 'discountPrice' && key !== 'images'} />
              }
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} />
              Featured
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
              Active
            </label>
          </div>
          <button type="submit" className="btn btn-primary">{editing ? 'Update Product' : 'Create Product'}</button>
        </form>
      </Modal>
    </div>
  )
}

export default AdminProducts
