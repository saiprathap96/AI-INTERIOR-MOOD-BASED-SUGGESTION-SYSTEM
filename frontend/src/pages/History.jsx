import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import {
  History as HistoryIcon, Eye, Copy, RefreshCw, Clock, Star,
  ChevronRight, X, Loader2, Search, Filter
} from 'lucide-react'
import { useToast } from '../components/ToastProvider'
import MoodBoardOutput from '../components/MoodBoardOutput'

function formatDate(isoStr) {
  return new Date(isoStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function formatBudget(b) {
  return `₹${Number(b).toLocaleString('en-IN')}`
}

export default function HistoryPage() {
  const addToast = useToast()
  const [generations, setGenerations] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [selectedDetail, setSelectedDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [regeneratingId, setRegeneratingId] = useState(null)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    try {
      const res = await axios.get('/api/history?limit=100')
      if (res.data.success) setGenerations(res.data.data)
    } catch {
      addToast('Failed to load history.', 'error')
    } finally {
      setLoading(false)
    }
  }, [addToast])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const openDetail = async (gen) => {
    setSelected(gen)
    setSelectedDetail(null)
    setDetailLoading(true)
    try {
      const res = await axios.get(`/api/history/${gen.id}`)
      if (res.data.success) setSelectedDetail(res.data.data)
    } catch {
      addToast('Failed to load generation details.', 'error')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleCopyOld = async (gen) => {
    try {
      const res = await axios.get(`/api/history/${gen.id}`)
      if (res.data.success) {
        await navigator.clipboard.writeText(res.data.data.aiResponse)
        addToast('Output copied to clipboard!', 'success')
      }
    } catch {
      addToast('Failed to copy.', 'error')
    }
  }

  const handleRegenerate = async (gen) => {
    setRegeneratingId(gen.id)
    try {
      const res = await axios.post('/api/generate', {
        roomType: gen.roomType,
        colourPreference: gen.colourPreference,
        budget: gen.budget,
        primaryContext: gen.primaryContext || '',
        requirements: gen.requirements || '',
        constraints: gen.constraints || '',
      })
      if (res.data.success) {
        addToast('Regenerated! Opening new output...', 'success')
        await fetchHistory()
      }
    } catch {
      addToast('Failed to regenerate.', 'error')
    } finally {
      setRegeneratingId(null)
    }
  }

  const filtered = generations.filter((g) => {
    const q = search.toLowerCase()
    return (
      g.roomType.toLowerCase().includes(q) ||
      g.colourPreference.toLowerCase().includes(q) ||
      String(g.budget).includes(q)
    )
  })

  const renderStars = (rating) => {
    if (!rating) return <span style={{ color: 'var(--clr-text-muted)', fontSize: 'var(--text-xs)' }}>No rating</span>
    return (
      <span style={{ color: 'var(--clr-gold)' }}>
        {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
        <span style={{ color: 'var(--clr-text-muted)', marginLeft: 4, fontSize: 'var(--text-xs)' }}>
          ({Number(rating).toFixed(1)})
        </span>
      </span>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>
          <HistoryIcon size={32} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 12 }} />
          Generation <span className="gold-accent">History</span>
        </h1>
        <p>Browse all past mood board generations. Open, copy, or regenerate any previous suggestion.</p>
      </div>

      {/* Search & Summary */}
      <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, position: 'relative', minWidth: 200 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-muted)' }} />
            <input
              id="history-search"
              className="form-input"
              placeholder="Search by room type, colour, budget..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>
          <div style={{ color: 'var(--clr-text-muted)', fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }}>
            <strong style={{ color: 'var(--clr-wood-dark)' }}>{filtered.length}</strong>
            {' '}of{' '}
            <strong style={{ color: 'var(--clr-wood-dark)' }}>{generations.length}</strong>
            {' '}generations
          </div>
          <button className="btn btn-outline btn-sm" onClick={fetchHistory} id="refresh-history-btn">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="card">
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">Loading history...</div>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>{search ? 'No matching results' : 'No generations yet'}</h3>
            <p>
              {search
                ? 'Try a different search term.'
                : 'Generate your first mood board from the Home page.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="history-grid">
          {filtered.map((gen, idx) => (
            <div
              key={gen.id}
              className="history-card animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.04}s` }}
            >
              <div className="history-card-top">
                <div>
                  <div className="history-card-title">
                    {gen.roomType} Set
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)', marginTop: 4 }}>
                    <Clock size={11} style={{ display: 'inline', verticalAlign: 'middle' }} />
                    {' '}{formatDate(gen.createdAt)}
                    {gen.responseTimeMs && <span style={{ marginLeft: 8 }}>⚡ {gen.responseTimeMs}ms</span>}
                  </div>
                </div>
                <div>{renderStars(gen.avgRating)}</div>
              </div>

              <div className="history-card-meta">
                <span className="tag tag-room">🏠 {gen.roomType}</span>
                <span className="tag tag-colour">🎨 {gen.colourPreference}</span>
                <span className="tag tag-budget">💰 {formatBudget(gen.budget)}</span>
                {gen.feedbackCount > 0 && (
                  <span className="tag tag-rating">💬 {gen.feedbackCount} feedback</span>
                )}
              </div>

              <div className="history-preview">
                {gen.primaryContext || `Room: ${gen.roomType}, Colour: ${gen.colourPreference}`}
              </div>

              <div className="history-card-actions">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => openDetail(gen)}
                  id={`view-${gen.id}`}
                >
                  <Eye size={13} /> View
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => handleCopyOld(gen)}
                  id={`copy-${gen.id}`}
                >
                  <Copy size={13} /> Copy
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleRegenerate(gen)}
                  disabled={regeneratingId === gen.id}
                  id={`regen-${gen.id}`}
                >
                  {regeneratingId === gen.id
                    ? <Loader2 size={13} style={{ animation: 'spin 0.8s linear infinite' }} />
                    : <RefreshCw size={13} />}
                  Regen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {selected.roomType} – {formatDate(selected.createdAt)}
              </h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)} id="close-modal-btn">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              {detailLoading ? (
                <div className="loading-overlay">
                  <div className="spinner" />
                  <div className="loading-text">Loading details...</div>
                </div>
              ) : selectedDetail ? (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
                    <span className="tag tag-room">🏠 {selectedDetail.roomType}</span>
                    <span className="tag tag-colour">🎨 {selectedDetail.colourPreference}</span>
                    <span className="tag tag-budget">💰 {formatBudget(selectedDetail.budget)}</span>
                    <span className="tag tag-rating">🤖 {selectedDetail.promptVersion}</span>
                    {selectedDetail.responseTimeMs && (
                      <span className="tag tag-rating">⚡ {selectedDetail.responseTimeMs}ms</span>
                    )}
                  </div>

                  <MoodBoardOutput
                    output={selectedDetail}
                    inputs={{
                      roomType: selectedDetail.roomType,
                      colourPreference: selectedDetail.colourPreference,
                      budget: selectedDetail.budget,
                      primaryContext: selectedDetail.primaryContext,
                      requirements: selectedDetail.requirements,
                      constraints: selectedDetail.constraints,
                    }}
                    onRegenerate={async () => {
                      await handleRegenerate(selectedDetail)
                      setSelected(null)
                    }}
                  />
                </>
              ) : null}
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
