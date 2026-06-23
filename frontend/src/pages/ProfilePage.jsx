import React, { useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { toast } from '../components/ui/Toast'

const ProfilePage = () => {
  const { user, updateProfile, setUser } = useContext(AuthContext)
  const navigate = useNavigate()
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', password: '' })
  const [saving, setSaving] = useState(false)
  const [addrForm, setAddrForm] = useState({ street: '', city: '', state: '', postalCode: '', country: '' })
  const [addingAddr, setAddingAddr] = useState(false)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    if (user) {
      fetch('/api/auth/profile', { headers: { Authorization: `Bearer ${user.token}` } })
        .then(r => r.json()).then(d => { setProfile(d); setForm({ name: d.name, email: d.email, password: '' }) })
    }
  }, [user])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { name: form.name, email: form.email }
      if (form.password) payload.password = form.password
      await updateProfile(payload)
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const handleAddAddr = async (e) => {
    e.preventDefault()
    setAddingAddr(true)
    try {
      const r = await fetch('/api/auth/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(addrForm)
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      toast.success('Address added!')
      setAddrForm({ street: '', city: '', state: '', postalCode: '', country: '' })
      // Refresh
      const pr = await fetch('/api/auth/profile', { headers: { Authorization: `Bearer ${user.token}` } })
      const pd = await pr.json()
      setProfile(pd)
    } catch (err) { toast.error(err.message) }
    finally { setAddingAddr(false) }
  }

  const handleDeleteAddr = async (addrId) => {
    try {
      const r = await fetch(`/api/auth/addresses/${addrId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${user.token}` }
      })
      if (r.ok) {
        toast.info('Address removed')
        const pr = await fetch('/api/auth/profile', { headers: { Authorization: `Bearer ${user.token}` } })
        const pd = await pr.json()
        setProfile(pd)
      }
    } catch (err) { toast.error(err.message) }
  }

  const navItems = [
    { id: 'profile', icon: '👤', label: 'Profile' },
    { id: 'addresses', icon: '📍', label: 'Addresses' },
    { id: 'security', icon: '🔒', label: 'Security' },
  ]

  return (
    <div className="container py-8">
      <div className="profile-layout">
        {/* Sidebar */}
        <aside className="profile-sidebar">
          <div className="profile-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <p style={{ textAlign: 'center', fontWeight: 700, fontSize: 16 }}>{user?.name}</p>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>{user?.email}</p>
          <nav className="profile-nav">
            {navItems.map(n => (
              <a key={n.id} href="#"
                className={tab === n.id ? 'active' : ''}
                onClick={e => { e.preventDefault(); setTab(n.id) }}>
                {n.icon} {n.label}
              </a>
            ))}
            <a href="#" onClick={e => { e.preventDefault(); navigate('/orders') }}>📦 My Orders</a>
            <a href="#" onClick={e => { e.preventDefault(); navigate('/wishlist') }}>❤️ Wishlist</a>
          </nav>
        </aside>

        <div className="profile-content">
          {tab === 'profile' && (
            <div className="section-card">
              <h3>Personal Information</h3>
              <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
              </form>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="section-card">
              <h3>Saved Addresses</h3>
              {profile?.addresses?.length > 0 && (
                <div className="address-grid" style={{ marginBottom: 24 }}>
                  {profile.addresses.map(addr => (
                    <div key={addr._id} className={`address-card ${addr.isDefault ? 'default' : ''}`}>
                      {addr.isDefault && <div className="default-tag">✓ Default</div>}
                      <p style={{ fontWeight: 600 }}>{addr.street}</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{addr.city}, {addr.state} {addr.postalCode}</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{addr.country}</p>
                      <div className="address-actions">
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteAddr(addr._id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <h4 style={{ marginBottom: 14, fontSize: 15, fontWeight: 600 }}>Add New Address</h4>
              <form onSubmit={handleAddAddr} style={{ display: 'grid', gap: 12 }}>
                {['street', 'city', 'state', 'postalCode', 'country'].map(f => (
                  <input key={f} className="form-input"
                    placeholder={f.charAt(0).toUpperCase() + f.slice(1).replace(/([A-Z])/g, ' $1')}
                    value={addrForm[f]}
                    onChange={e => setAddrForm(a => ({ ...a, [f]: e.target.value }))}
                    required />
                ))}
                <button type="submit" className="btn btn-primary" disabled={addingAddr}>{addingAddr ? 'Adding…' : 'Add Address'}</button>
              </form>
            </div>
          )}

          {tab === 'security' && (
            <div className="section-card">
              <h3>Change Password</h3>
              <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input className="form-input" type="password" placeholder="Enter new password (min. 6 chars)"
                    value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Updating…' : 'Update Password'}</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
