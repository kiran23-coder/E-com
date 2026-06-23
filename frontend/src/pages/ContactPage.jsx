import React, { useState } from 'react'
import { toast } from '../components/ui/Toast'

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    toast.success('Message sent! We\'ll respond within 24 hours.')
  }

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Contact Us</h1>
          <p>We're here to help. Send us a message and we'll respond within 24 hours.</p>
        </div>
      </div>
      <div className="container py-16">
        <div className="contact-grid">
          <div className="contact-info">
            <h2>Get In Touch</h2>
            <p>Have a question, feedback, or issue? We love hearing from our customers. Reach out through any of the channels below.</p>
            {[
              { icon: '📧', label: 'Email', value: 'a.kiran9645@gmail.com' },
              { icon: '📞', label: 'Phone', value: '+91 9244297145' },
              { icon: '📍', label: 'Address', value: '123 Commerce Ave, San Francisco, CA 94102' },
              { icon: '🕒', label: 'Hours', value: 'Mon–Fri: 9am – 6pm PST' },
            ].map(item => (
              <div key={item.label} className="contact-detail">
                <div className="ci-icon">{item.icon}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{item.label}</div>
                  <div style={{ fontWeight: 500, marginTop: 2 }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="contact-form">
            {sent ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
                <h3>Message Sent!</h3>
                <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>We'll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Send a Message</h3>
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input className="form-input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input className="form-input" required value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea className="form-input" rows={5} required style={{ resize: 'vertical' }}
                    value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
                </div>
                <button type="submit" className="btn btn-primary btn-lg">Send Message →</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default ContactPage
