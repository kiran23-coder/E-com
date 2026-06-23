import React, { useEffect, useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { toast } from '../components/ui/Toast'

const AdminUsers = () => {
  const { user } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const loadUsers = () => {
    fetch('/api/admin/users', { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.json()).then(d => { setUsers(Array.isArray(d) ? d : []); setLoading(false) })
  }

  useEffect(() => { loadUsers() }, [])

  const toggleRole = async (u) => {
    const newRole = u.role === 'admin' ? 'customer' : 'admin'
    if (!confirm(`Change ${u.name}'s role to ${newRole}?`)) return
    try {
      const r = await fetch(`/api/admin/users/${u._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ role: newRole })
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      setUsers(prev => prev.map(usr => usr._id === u._id ? d : usr))
      toast.success('Role updated!')
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (u) => {
    if (!confirm(`Delete user ${u.name}? This cannot be undone.`)) return
    try {
      const r = await fetch(`/api/admin/users/${u._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${user.token}` } })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message)
      setUsers(prev => prev.filter(usr => usr._id !== u._id))
      toast.success('User deleted')
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div>
      <div className="admin-topbar">
        <h1 className="admin-title">Users ({users.length})</h1>
      </div>
      {loading ? <p>Loading…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{u.email}</td>
                  <td>
                    <span style={{
                      padding: '3px 12px', borderRadius: 'var(--radius-full)', fontSize: 12, fontWeight: 700,
                      background: u.role === 'admin' ? 'rgba(108,99,255,.15)' : 'rgba(56,189,248,.1)',
                      color: u.role === 'admin' ? 'var(--primary)' : '#0284c7'
                    }}>{u.role}</span>
                  </td>
                  <td>{u.isVerified ? '✅' : '❌'}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => toggleRole(u)}>
                        {u.role === 'admin' ? '→ Customer' : '→ Admin'}
                      </button>
                      {u._id !== user._id && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u)}>Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminUsers
