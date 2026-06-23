import React, { useState } from 'react'

const faqs = [
  { q: 'How long does shipping take?', a: 'Standard shipping takes 3-7 business days. Express shipping (1-2 days) is available at checkout. Orders above $100 qualify for free standard shipping.' },
  { q: 'What is your return policy?', a: 'We offer a hassle-free 30-day return policy. If you\'re not satisfied, contact us within 30 days of delivery and we\'ll arrange a return or replacement.' },
  { q: 'Are the products genuine?', a: 'Yes, 100%. We source directly from verified manufacturers and authorized distributors. Every product undergoes quality verification before listing.' },
  { q: 'How do I track my order?', a: 'Once your order ships, you\'ll receive a tracking number via email. You can also track your orders in real-time from the "My Orders" page in your account.' },
  { q: 'Can I cancel my order?', a: 'Orders can be cancelled as long as they haven\'t been shipped yet. Go to My Orders and click "Cancel" next to any Pending or Processing order.' },
  { q: 'Do you ship internationally?', a: 'Currently we ship within the United States. International shipping is coming soon — subscribe to our newsletter to be notified.' },
  { q: 'How do I use a coupon code?', a: 'Add items to your cart, then go to the cart page. Enter your coupon code in the "Coupon code" field and click Apply before proceeding to checkout.' },
  { q: 'Is my payment information secure?', a: 'Absolutely. We use industry-standard SSL encryption and never store your full card details on our servers. All transactions are processed securely.' },
]

const FAQPage = () => {
  const [open, setOpen] = useState(null)
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Frequently Asked Questions</h1>
          <p>Find quick answers to the most common questions about ShopX.</p>
        </div>
      </div>
      <div className="container py-16" style={{ maxWidth: 780 }}>
        {faqs.map((faq, i) => (
          <div key={i} className={`faq-item ${open === i ? 'open' : ''}`}>
            <div className="faq-question" onClick={() => setOpen(open === i ? null : i)}>
              {faq.q}
              <span className="faq-chevron">▾</span>
            </div>
            <div className="faq-answer"><p>{faq.a}</p></div>
          </div>
        ))}
      </div>
    </>
  )
}

export default FAQPage
