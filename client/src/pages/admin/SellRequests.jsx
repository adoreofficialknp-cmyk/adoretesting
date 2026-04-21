import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { AdminNav } from './Dashboard'
import { Spinner } from '../../components/UI'
import { useToast } from '../../context/ToastContext'

const fmt = n => `₹${Number(n || 0).toLocaleString('en-IN')}`

const STATUS_CONFIG = {
  PENDING:   { color: '#FF9800', bg: '#FFF8E1', label: 'Pending'   },
  REVIEWING: { color: '#2196F3', bg: '#E3F2FD', label: 'Reviewing' },
  APPROVED:  { color: '#4CAF50', bg: '#E8F5E9', label: 'Approved'  },
  REJECTED:  { color: '#F44336', bg: '#FDECEA', label: 'Rejected'  },
  COMPLETED: { color: '#9C27B0', bg: '#F3E5F5', label: 'Completed' },
}

const CONDITION_LABEL = {
  EXCELLENT: { label: 'Excellent', color: '#4CAF50', icon: '✨' },
  GOOD:      { label: 'Good',      color: '#8BC34A', icon: '👍' },
  FAIR:      { label: 'Fair',      color: '#FF9800', icon: '🔶' },
  POOR:      { label: 'Poor',      color: '#F44336', icon: '⚠️' },
}

export default function AdminSellRequests() {
  const { showToast } = useToast()
  const [requests,  setRequests]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [updating,  setUpdating]  = useState(null)
  const [expanded,  setExpanded]  = useState(null)
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [noteEdits, setNoteEdits] = useState({})

  useEffect(() => { fetchRequests() }, [])

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/sell')
      setRequests(data)
    } catch {
      showToast('Failed to fetch sell requests')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    setUpdating(id)
    try {
      const adminNotes = noteEdits[id] !== undefined ? noteEdits[id] : requests.find(r => r.id === id)?.adminNotes
      await api.put(`/sell/${id}/status`, { status, adminNotes })
      setRequests(rs => rs.map(r => r.id === id ? { ...r, status, adminNotes } : r))
      showToast('Status updated ✓')
    } catch {
      showToast('Failed to update status')
    } finally {
      setUpdating(null)
    }
  }

  const saveNote = async (id) => {
    const note = noteEdits[id]
    if (note === undefined) return
    setUpdating(id + '_note')
    try {
      const r = requests.find(x => x.id === id)
      await api.put(`/sell/${id}/status`, { status: r.status, adminNotes: note })
      setRequests(rs => rs.map(r => r.id === id ? { ...r, adminNotes: note } : r))
      setNoteEdits(n => { const c = { ...n }; delete c[id]; return c })
      showToast('Note saved ✓')
    } catch {
      showToast('Failed to save note')
    } finally {
      setUpdating(null)
    }
  }

  const filtered = filterStatus === 'ALL' ? requests : requests.filter(r => r.status === filterStatus)

  const stats = {
    total:     requests.length,
    pending:   requests.filter(r => r.status === 'PENDING').length,
    approved:  requests.filter(r => r.status === 'APPROVED').length,
    completed: requests.filter(r => r.status === 'COMPLETED').length,
    totalPayout: requests.filter(r => ['APPROVED','COMPLETED'].includes(r.status)).reduce((s, r) => s + (r.returnAmount || 0), 0),
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fafaf8' }}>
      <AdminNav active="/admin/sell" />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 5% 60px' }}>

        {/* Header */}
        <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 600, marginBottom: 8 }}>Admin</div>
        <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(26px,3vw,36px)', fontWeight: 600, color: 'var(--ink)', marginBottom: 8 }}>Sell-Back Requests</h1>
        <p style={{ fontSize: 13, color: 'var(--ink-60)', marginBottom: 32 }}>Customers requesting to sell Adore jewellery at 75% return value.</p>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Requests', value: stats.total,             color: '#333'    },
            { label: 'Pending Review', value: stats.pending,           color: '#FF9800' },
            { label: 'Approved',       value: stats.approved,          color: '#4CAF50' },
            { label: 'Completed',      value: stats.completed,         color: '#9C27B0' },
            { label: 'Total Payouts',  value: fmt(stats.totalPayout),  color: 'var(--gold)' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', border: '1px solid var(--ink-10)', borderRadius: 8, padding: '18px 20px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-40)', marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {['ALL', ...Object.keys(STATUS_CONFIG)].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: '6px 16px', borderRadius: 20, border: `1.5px solid ${filterStatus === s ? (STATUS_CONFIG[s]?.color || 'var(--ink)') : 'var(--ink-10)'}`,
                background: filterStatus === s ? (STATUS_CONFIG[s]?.bg || 'var(--ink)') : '#fff',
                color: filterStatus === s ? (STATUS_CONFIG[s]?.color || '#fff') : 'var(--ink-60)',
                fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase',
                cursor: 'pointer', fontFamily: "'Jost',sans-serif", transition: 'all .2s'
              }}
            >
              {s === 'ALL' ? `All (${requests.length})` : `${STATUS_CONFIG[s].label} (${requests.filter(r => r.status === s).length})`}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><Spinner size={40} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', background: '#fff', border: '1px solid var(--ink-10)', borderRadius: 8 }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>💎</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink-60)' }}>No sell-back requests yet</div>
            <div style={{ fontSize: 13, color: 'var(--ink-40)', marginTop: 8 }}>They will appear here once customers submit requests.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.map(r => {
              const sc  = STATUS_CONFIG[r.status]  || STATUS_CONFIG.PENDING
              const cnd = CONDITION_LABEL[r.condition] || { label: r.condition, color: '#aaa', icon: '❓' }
              const isOpen = expanded === r.id

              return (
                <div key={r.id} style={{ background: '#fff', border: '1px solid var(--ink-10)', borderRadius: 8, overflow: 'hidden' }}>
                  {/* Card header */}
                  <div
                    onClick={() => setExpanded(isOpen ? null : r.id)}
                    style={{ padding: '20px 24px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}
                  >
                    <div style={{ flex: '1 1 300px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)', margin: 0 }}>{r.productName}</h3>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 10, background: sc.bg, color: sc.color, letterSpacing: '.06em', textTransform: 'uppercase' }}>{sc.label}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 10, background: cnd.color + '15', color: cnd.color }}>{cnd.icon} {cnd.label}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-40)' }}>
                        {r.category} · Submitted {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} by <strong>{r.name}</strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: 'var(--ink-40)', marginBottom: 2 }}>Original Price</div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>{fmt(r.originalPrice)}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: 'var(--ink-40)', marginBottom: 2 }}>Return (75%)</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#4CAF50' }}>{fmt(r.returnAmount)}</div>
                      </div>
                      <span style={{ fontSize: 18, color: 'var(--ink-40)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s', display: 'inline-block' }}>▾</span>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {isOpen && (
                    <div style={{ borderTop: '1px solid var(--ink-10)', padding: '20px 24px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24, marginBottom: 20 }}>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-40)', marginBottom: 10, letterSpacing: '.08em' }}>Item Info</div>
                          <div style={{ fontSize: 13, color: 'var(--ink-60)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div>Category: <strong>{r.category}</strong></div>
                            {r.purchaseDate && <div>Purchased: <strong>{new Date(r.purchaseDate).toLocaleDateString('en-IN')}</strong></div>}
                            <div>Condition: <strong style={{ color: cnd.color }}>{cnd.icon} {cnd.label}</strong></div>
                            {r.description && <div style={{ marginTop: 4 }}>Description: <em style={{ color: 'var(--ink-60)' }}>{r.description}</em></div>}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-40)', marginBottom: 10, letterSpacing: '.08em' }}>Contact Info</div>
                          <div style={{ fontSize: 13, color: 'var(--ink-60)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div>Name: <strong>{r.name}</strong></div>
                            <div>Phone: <a href={`tel:${r.phone}`} style={{ color: 'var(--gold)', fontWeight: 700 }}>{r.phone}</a></div>
                            <div>Email: <a href={`mailto:${r.email}`} style={{ color: 'var(--gold)', fontWeight: 700 }}>{r.email}</a></div>
                            {r.notes && <div style={{ marginTop: 4 }}>Notes: <em>{r.notes}</em></div>}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-40)', marginBottom: 10, letterSpacing: '.08em' }}>Financials</div>
                          <div style={{ fontSize: 13, color: 'var(--ink-60)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div>Original Price: <strong>{fmt(r.originalPrice)}</strong></div>
                            <div>Return Owed (75%): <strong style={{ color: '#4CAF50', fontSize: 15 }}>{fmt(r.returnAmount)}</strong></div>
                            {r.user && <div style={{ marginTop: 4, fontSize: 11, color: 'var(--ink-40)' }}>Account: {r.user.email}</div>}
                          </div>
                        </div>
                      </div>

                      {/* Admin note */}
                      <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-40)', marginBottom: 8, letterSpacing: '.08em' }}>Admin Note</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <textarea
                            rows={2}
                            placeholder="Internal notes (not visible to customer)…"
                            value={noteEdits[r.id] !== undefined ? noteEdits[r.id] : (r.adminNotes || '')}
                            onChange={e => setNoteEdits(n => ({ ...n, [r.id]: e.target.value }))}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid var(--ink-10)', fontSize: 12, fontFamily: "'Jost',sans-serif", resize: 'vertical', outline: 'none' }}
                          />
                          {noteEdits[r.id] !== undefined && (
                            <button
                              onClick={() => saveNote(r.id)}
                              disabled={updating === r.id + '_note'}
                              style={{ padding: '8px 16px', borderRadius: 6, background: 'var(--ink)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: "'Jost',sans-serif", alignSelf: 'flex-start', whiteSpace: 'nowrap' }}
                            >
                              {updating === r.id + '_note' ? '…' : 'Save'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Status updater */}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-60)' }}>Update Status:</span>
                        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                          <button
                            key={key}
                            onClick={() => updateStatus(r.id, key)}
                            disabled={r.status === key || updating === r.id}
                            style={{
                              padding: '7px 14px', borderRadius: 6,
                              background: r.status === key ? cfg.bg : '#fff',
                              color: r.status === key ? cfg.color : 'var(--ink-60)',
                              border: `1.5px solid ${r.status === key ? cfg.color : 'var(--ink-10)'}`,
                              cursor: r.status === key ? 'default' : 'pointer',
                              fontSize: 11, fontWeight: 700, letterSpacing: '.06em',
                              fontFamily: "'Jost',sans-serif", transition: 'all .2s',
                              opacity: updating === r.id && r.status !== key ? .5 : 1,
                            }}
                          >
                            {r.status === key && '✓ '}{cfg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
