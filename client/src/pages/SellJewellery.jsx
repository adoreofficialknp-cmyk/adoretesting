import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../utils/api'

const CATEGORIES = ['Ring', 'Necklace', 'Pendant', 'Earrings', 'Bracelet', 'Bangle', 'Chain', 'Anklet', 'Brooch', 'Other']
const CONDITIONS = [
  { value: 'EXCELLENT', label: 'Excellent', desc: 'Like new, no scratches or signs of wear', icon: '✨', color: '#4CAF50' },
  { value: 'GOOD',      label: 'Good',      desc: 'Minor signs of wear, well maintained',    icon: '👍', color: '#8BC34A' },
  { value: 'FAIR',      label: 'Fair',      desc: 'Visible wear, may need minor polishing',  icon: '🔶', color: '#FF9800' },
  { value: 'POOR',      label: 'Poor',      desc: 'Heavy wear, damage or missing parts',     icon: '⚠️', color: '#F44336' },
]

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10, outline: 'none',
  fontSize: 13, border: '1.5px solid var(--pink-border)',
  fontFamily: "'Jost',sans-serif", color: '#333', background: '#fff',
  boxSizing: 'border-box', transition: 'border-color .2s'
}
const lbl = {
  display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: '.1em',
  textTransform: 'uppercase', color: '#888', marginBottom: 8
}
const fmt = n => `₹${Number(n).toLocaleString('en-IN')}`

export default function SellJewellery() {
  const navigate      = useNavigate()
  const { user }      = useAuth()
  const { showToast } = useToast()

  const [form, setForm] = useState({
    productName: '', category: '', purchaseDate: '', originalPrice: '',
    condition: '', description: '', name: user?.name || '', phone: '', email: user?.email || '', notes: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted,  setSubmitted]  = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const returnAmount = form.originalPrice ? Math.round(parseFloat(form.originalPrice) * 0.75) : 0

  const isValid = form.productName && form.category && form.originalPrice &&
                  form.condition && form.name && form.phone && form.email

  const handleSubmit = async () => {
    if (!isValid || submitting) return
    if (!user) { showToast('Please login to submit a request'); navigate('/login'); return }
    setSubmitting(true)
    try {
      const { data } = await api.post('/sell', { ...form })
      setSubmitted(data)
      showToast('Sell request submitted! We\'ll contact you within 24–48 hours. 💎')
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to submit. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  /* ── Success screen ──────────────────────────────────────────── */
  if (submitted) return (
    <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 5%', background: 'var(--pink-bg)', textAlign: 'center' }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--pink-pale)', border: '2px solid var(--pink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, marginBottom: 24 }}>💎</div>
      <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--pink)', fontWeight: 600, marginBottom: 12 }}>Request Received</div>
      <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(26px,3.5vw,40px)', fontWeight: 600, color: 'var(--pink-dark)', marginBottom: 16, lineHeight: 1.1 }}>Your Sell Request is Submitted</h1>
      <p style={{ fontSize: 14, color: '#777', lineHeight: 1.8, marginBottom: 24, maxWidth: 480 }}>
        Our team will review your jewellery details and contact you on <strong>{form.phone}</strong> within 24–48 hours to arrange pickup or drop-off.
      </p>
      <div style={{ background: '#fff', border: '1px solid var(--pink-border)', borderRadius: 16, padding: '20px 24px', marginBottom: 28, maxWidth: 420, width: '100%', textAlign: 'left' }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#bbb', marginBottom: 14 }}>Summary</div>
        {[
          ['Item',          submitted.productName],
          ['Category',      submitted.category],
          ['Condition',     submitted.condition],
          ['Original Price', fmt(submitted.originalPrice)],
          ['Your Return',   fmt(submitted.returnAmount) + ' (75%)'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, marginBottom: 8, borderBottom: '1px solid var(--pink-pale)' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '.06em' }}>{k}</span>
            <span style={{ fontSize: 13, color: k === 'Your Return' ? 'var(--pink)' : '#333', fontWeight: k === 'Your Return' ? 800 : 600 }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 8, padding: '10px 12px', background: '#FFF8E1', borderRadius: 8, fontSize: 12, color: '#E65100' }}>
          ⏳ Estimated payout within 3–5 working days after pickup &amp; verification.
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn-pink" onClick={() => navigate('/orders')}>View My Orders</button>
        <button className="btn-outline" onClick={() => { setSubmitted(null); setForm({ productName:'', category:'', purchaseDate:'', originalPrice:'', condition:'', description:'', name: user?.name||'', phone:'', email: user?.email||'', notes:'' }) }}>New Request</button>
      </div>
    </div>
  )

  /* ── Main page ───────────────────────────────────────────────── */
  return (
    <div style={{ background: 'var(--pink-bg)', minHeight: '100vh' }}>

      {/* HERO */}
      <div style={{ background: 'linear-gradient(135deg, var(--pink-pale) 0%, #fff0f5 100%)', padding: 'clamp(28px,5vw,56px) 5%', borderBottom: '1px solid var(--pink-border)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: .04, backgroundImage: 'radial-gradient(circle, var(--pink) 1px, transparent 1px)', backgroundSize: '22px 22px', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 820, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--pink)', fontWeight: 600, marginBottom: 12 }}>✦ Adore Resell Programme</div>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(30px,5vw,54px)', fontWeight: 600, color: 'var(--pink-dark)', lineHeight: 1.1, marginBottom: 16 }}>Sell Your<br />Adore Jewellery</h1>
          <p style={{ fontSize: 15, color: '#AD1457', lineHeight: 1.7, marginBottom: 28, maxWidth: 500 }}>
            Bought something from us and want to upgrade? We buy back any Adore jewellery at <strong>75% of the original purchase price</strong> — no hassle, just love.
          </p>
          {/* 3 value props */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              { icon: '💰', label: '75% Return', sub: 'of original price' },
              { icon: '🚚', label: 'Free Pickup', sub: 'doorstep collection' },
              { icon: '⚡', label: 'Fast Payout', sub: '3–5 working days' },
            ].map(f => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: '1.5px solid var(--pink-border)', borderRadius: 12, padding: '10px 16px' }}>
                <span style={{ fontSize: 20 }}>{f.icon}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--pink-dark)' }}>{f.label}</div>
                  <div style={{ fontSize: 10, color: '#aaa' }}>{f.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FORM */}
      <div style={{ padding: 'clamp(24px,4vw,48px) 5%' }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>

          {/* HOW IT WORKS */}
          <div style={{ background: '#fff', border: '1.5px solid var(--pink-border)', borderRadius: 16, padding: 'clamp(18px,3vw,28px)', marginBottom: 28 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--pink)', marginBottom: 16 }}>How It Works</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
              {[
                { n: '01', t: 'Submit Request', d: 'Fill in your jewellery details below' },
                { n: '02', t: 'We Review',      d: 'Our team verifies and approves within 48 hrs' },
                { n: '03', t: 'Free Pickup',    d: 'We arrange a doorstep pickup at your convenience' },
                { n: '04', t: 'Get Paid',       d: 'Receive 75% of your original price in 3–5 days' },
              ].map(s => (
                <div key={s.n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--pink-pale)', border: '2px solid var(--pink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: 'var(--pink)', flexShrink: 0 }}>{s.n}</div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--pink-dark)', marginBottom: 3 }}>{s.t}</div>
                    <div style={{ fontSize: 11, color: '#aaa', lineHeight: 1.5 }}>{s.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* MAIN FORM */}
          <div style={{ background: '#fff', border: '1.5px solid var(--pink-border)', borderRadius: 20, padding: 'clamp(20px,3vw,36px)', boxShadow: '0 4px 24px rgba(160,113,79,.07)' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--pink)', fontWeight: 600, marginBottom: 8 }}>✦ Sell Request Form</div>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(22px,3vw,32px)', fontWeight: 600, color: 'var(--pink-dark)', margin: 0 }}>Tell Us About Your Jewellery</h2>
              <p style={{ fontSize: 13, color: '#999', marginTop: 8 }}>Only Adore-purchased jewellery is eligible. All items are verified before payout.</p>
            </div>

            {/* Section 1: Item Details */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.12em', color: 'var(--pink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--pink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>1</div>
                Item Details
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div>
                  <label style={lbl}>Product Name *</label>
                  <input style={inputStyle} placeholder="e.g. Rose Gold Solitaire Ring" value={form.productName} onChange={e => set('productName', e.target.value)} />
                </div>
                <div>
                  <label style={lbl}>Category *</label>
                  <select style={inputStyle} value={form.category} onChange={e => set('category', e.target.value)}>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Purchase Date</label>
                  <input style={inputStyle} type="date" value={form.purchaseDate} onChange={e => set('purchaseDate', e.target.value)} />
                </div>
                <div>
                  <label style={lbl}>Original Purchase Price (₹) *</label>
                  <input style={inputStyle} type="number" placeholder="e.g. 45000" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)} min="0" />
                </div>
              </div>

              {/* Return calculator */}
              {form.originalPrice > 0 && (
                <div style={{ marginTop: 16, padding: '14px 18px', background: 'linear-gradient(135deg, var(--pink-pale), #fff0f5)', border: '1.5px solid var(--pink-border)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#aaa', marginBottom: 4 }}>Your Estimated Return</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--pink)', fontFamily: "'Cormorant Garamond',serif" }}>{fmt(returnAmount)}</div>
                    <div style={{ fontSize: 11, color: '#bbb', marginTop: 2 }}>75% of {fmt(parseFloat(form.originalPrice) || 0)}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 32 }}>💰</div>
                    <div style={{ fontSize: 11, color: 'var(--pink)', fontWeight: 700 }}>Paid within 3–5 days</div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Condition */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.12em', color: 'var(--pink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--pink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>2</div>
                Item Condition *
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                {CONDITIONS.map(c => (
                  <div
                    key={c.value}
                    onClick={() => set('condition', c.value)}
                    style={{
                      padding: '14px 16px', borderRadius: 12, cursor: 'pointer',
                      border: `2px solid ${form.condition === c.value ? c.color : 'var(--pink-border)'}`,
                      background: form.condition === c.value ? c.color + '12' : '#fff',
                      transition: 'all .2s', position: 'relative'
                    }}
                  >
                    {form.condition === c.value && (
                      <div style={{ position: 'absolute', top: 8, right: 8, width: 16, height: 16, borderRadius: '50%', background: c.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800 }}>✓</div>
                    )}
                    <div style={{ fontSize: 18, marginBottom: 6 }}>{c.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: form.condition === c.value ? c.color : 'var(--pink-dark)', marginBottom: 4 }}>{c.label}</div>
                    <div style={{ fontSize: 11, color: '#aaa', lineHeight: 1.4 }}>{c.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 3: Description */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.12em', color: 'var(--pink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--pink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>3</div>
                Additional Details
              </div>
              <div>
                <label style={lbl}>Describe Your Item <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: '#ccc' }}>(optional)</span></label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={3} placeholder="Tell us more about the item — metal type, stone details, any defects, original packaging included, etc." value={form.description} onChange={e => set('description', e.target.value)} />
              </div>
            </div>

            {/* Section 4: Contact */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.12em', color: 'var(--pink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--pink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>4</div>
                Your Contact Details
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={lbl}>Full Name *</label>
                  <input style={inputStyle} placeholder="Your name" value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div>
                  <label style={lbl}>Phone *</label>
                  <input style={inputStyle} type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} />
                </div>
                <div>
                  <label style={lbl}>Email *</label>
                  <input style={inputStyle} type="email" placeholder="your@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
                </div>
              </div>
              <div>
                <label style={lbl}>Additional Notes <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: '#ccc' }}>(optional)</span></label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={2} placeholder="Preferred pickup time, address hints, bank details preference, etc." value={form.notes} onChange={e => set('notes', e.target.value)} />
              </div>
            </div>

            {/* Terms notice */}
            <div style={{ padding: '12px 16px', background: '#FFF8E1', borderRadius: 10, marginBottom: 24, fontSize: 12, color: '#795548', lineHeight: 1.6 }}>
              ⓘ &nbsp;Only jewellery purchased from Adore is eligible. Final payout is subject to physical inspection. The 75% return is based on verified original purchase price.
            </div>

            <button
              onClick={handleSubmit}
              disabled={!isValid || submitting}
              style={{
                width: '100%', padding: 16, borderRadius: 12,
                background: isValid && !submitting ? 'var(--pink)' : '#eee',
                color: isValid && !submitting ? '#fff' : '#bbb',
                border: 'none', cursor: isValid && !submitting ? 'pointer' : 'not-allowed',
                fontSize: 14, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase',
                fontFamily: "'Jost',sans-serif", transition: 'background .2s'
              }}
            >
              {submitting ? 'Submitting…' : 'Submit Sell Request 💎'}
            </button>
            <p style={{ fontSize: 11, color: '#bbb', textAlign: 'center', marginTop: 12, lineHeight: 1.6 }}>
              No charges. Our team will contact you within 24–48 hours to confirm.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
