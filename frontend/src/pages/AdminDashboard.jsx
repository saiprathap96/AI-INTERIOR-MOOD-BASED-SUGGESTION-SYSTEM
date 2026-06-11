import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { BarChart3, TrendingUp, Users, Star, ThumbsUp, ThumbsDown, RefreshCw, Award, AlertCircle } from 'lucide-react'
import { useToast } from '../components/ToastProvider'

function StatCard({ icon, value, label, accent = 'wood' }) {
  return (
    <div className={`stat-card ${accent}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function BarChartBlock({ title, data, maxValue, colorStart = 'var(--clr-wood-medium)', colorEnd = 'var(--clr-wood-warm)' }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-card">
        <h3>{title}</h3>
        <div className="empty-state" style={{ padding: 'var(--space-xl)' }}>
          <div style={{ fontSize: '2rem' }}>📊</div>
          <p style={{ fontSize: 'var(--text-sm)' }}>No data yet</p>
        </div>
      </div>
    )
  }
  const max = maxValue || Math.max(...data.map((d) => d.count || d.value || 0)) || 1
  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <div className="bar-chart">
        {data.map((item, i) => {
          const val = item.count ?? item.value ?? 0
          const pct = Math.round((val / max) * 100)
          return (
            <div key={i} className="bar-item">
              <span className="bar-label" title={item.name || item.range || item.label}>
                {item.name || item.range || item.label}
              </span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${colorStart}, ${colorEnd})` }}
                />
              </div>
              <span className="bar-value">{val}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function LineChart({ data }) {
  if (!data || data.length === 0) return null
  const counts = data.map((d) => d.count || 0)
  const max = Math.max(...counts) || 1
  const W = 400, H = 100
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (W - 20) + 10
    const y = H - 10 - ((d.count || 0) / max) * (H - 20)
    return `${x},${y}`
  })
  const polyline = pts.join(' ')

  return (
    <div className="line-chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="line-chart-svg" style={{ width: '100%', height: 120 }}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--clr-wood-warm)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--clr-wood-warm)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((p) => (
          <line
            key={p}
            x1="10" y1={H - 10 - (p / 100) * (H - 20)}
            x2={W - 10} y2={H - 10 - (p / 100) * (H - 20)}
            stroke="var(--clr-beige)" strokeWidth="1"
          />
        ))}
        {/* Area fill */}
        <polygon
          points={`10,${H - 10} ${polyline} ${(data.length - 1) / (data.length - 1) * (W - 20) + 10},${H - 10}`}
          fill="url(#lineGrad)"
        />
        {/* Line */}
        <polyline points={polyline} fill="none" stroke="var(--clr-wood-warm)" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Dots */}
        {pts.map((pt, i) => {
          const [x, y] = pt.split(',').map(Number)
          return <circle key={i} cx={x} cy={y} r="3.5" fill="var(--clr-wood-dark)" stroke="var(--clr-gold)" strokeWidth="1.5" />
        })}
        {/* Labels */}
        {data.filter((_, i) => i % Math.max(1, Math.floor(data.length / 7)) === 0 || i === data.length - 1).map((d, j, arr) => {
          const origIdx = data.indexOf(d)
          const [x] = pts[origIdx].split(',').map(Number)
          return (
            <text key={j} x={x} y={H} fontSize="7" fill="var(--clr-text-muted)" textAnchor="middle">
              {d.date?.slice(5)}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

function QualityTrendChart({ data }) {
  if (!data || data.length === 0) return null
  const ratings = data.map((d) => d.avgRating || 0)
  const W = 400, H = 100
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (W - 20) + 10
    const y = H - 10 - ((d.avgRating || 0) / 5) * (H - 20)
    return `${x},${y}`
  })
  const polyline = pts.join(' ')

  return (
    <div className="line-chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="line-chart-svg" style={{ width: '100%', height: 120 }}>
        <defs>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--clr-gold)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--clr-gold)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[1,2,3,4,5].map((r) => (
          <line key={r} x1="10" y1={H - 10 - ((r) / 5) * (H - 20)} x2={W - 10} y2={H - 10 - ((r) / 5) * (H - 20)}
            stroke="var(--clr-beige)" strokeWidth="1" />
        ))}
        <polygon
          points={`10,${H - 10} ${polyline} ${(data.length - 1) / (data.length - 1) * (W - 20) + 10},${H - 10}`}
          fill="url(#goldGrad)"
        />
        <polyline points={polyline} fill="none" stroke="var(--clr-gold)" strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map((pt, i) => {
          const [x, y] = pt.split(',').map(Number)
          return data[i].avgRating
            ? <circle key={i} cx={x} cy={y} r="3.5" fill="var(--clr-wood-dark)" stroke="var(--clr-gold)" strokeWidth="1.5" />
            : null
        })}
        {data.filter((_, i) => i % Math.max(1, Math.floor(data.length / 7)) === 0 || i === data.length - 1).map((d) => {
          const origIdx = data.indexOf(d)
          const [x] = pts[origIdx].split(',').map(Number)
          return (
            <text key={origIdx} x={x} y={H} fontSize="7" fill="var(--clr-text-muted)" textAnchor="middle">
              {d.date?.slice(5)}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

export default function AdminDashboard() {
  const addToast = useToast()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastRefresh, setLastRefresh] = useState(null)

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get('/api/admin/analytics')
      if (res.data.success) {
        setAnalytics(res.data.data)
        setLastRefresh(new Date())
      }
    } catch (err) {
      setError('Failed to load analytics. Is the backend running?')
      addToast('Failed to load analytics.', 'error')
    } finally {
      setLoading(false)
    }
  }, [addToast])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const d = analytics

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <div>
          <h1>
            <BarChart3 size={32} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 12 }} />
            Admin <span className="gold-accent">Analytics</span>
          </h1>
          <p>Insights into AI mood board usage, quality ratings, and customer preferences.</p>
          {lastRefresh && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)', marginTop: 4 }}>
              Last refreshed: {lastRefresh.toLocaleTimeString('en-IN')}
            </p>
          )}
        </div>
        <button className="btn btn-outline" onClick={fetchAnalytics} disabled={loading} id="refresh-analytics-btn">
          <RefreshCw size={16} style={loading ? { animation: 'spin 0.8s linear infinite' } : {}} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {loading && !d ? (
        <div className="card">
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">Loading analytics...</div>
          </div>
        </div>
      ) : d ? (
        <>
          {/* KPI Stats */}
          <div className="stats-grid">
            <StatCard icon="🪑" value={d.totalGenerations} label="Total Generations" accent="wood" />
            <StatCard icon="⭐" value={d.avgRating ? `${d.avgRating}/5` : '—'} label="Avg Quality Rating" accent="gold" />
            <StatCard icon="💬" value={d.totalFeedback} label="Total Feedback" accent="success" />
            <StatCard icon="👍" value={d.thumbsUp} label="Thumbs Up" accent="success" />
            <StatCard icon="👎" value={d.thumbsDown} label="Thumbs Down" accent="info" />
            <StatCard
              icon="📈"
              value={d.dailyCounts?.slice(-7).reduce((s, x) => s + x.count, 0) || 0}
              label="Last 7 Days"
              accent="gold"
            />
          </div>

          {/* Charts Row 1 */}
          <div className="charts-grid">
            <div className="chart-card">
              <h3>📅 Daily Generations (Last 30 Days)</h3>
              <LineChart data={d.dailyCounts} />
            </div>
            <div className="chart-card">
              <h3>⭐ Quality Trend (Last 7 Days)</h3>
              <QualityTrendChart data={d.qualityTrend} />
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="charts-grid">
            <BarChartBlock
              title="🏠 Top Room Types"
              data={d.topRoomTypes}
            />
            <BarChartBlock
              title="🎨 Top Colour Preferences"
              data={d.topColours}
              colorStart="var(--clr-gold)"
              colorEnd="var(--clr-wood-warm)"
            />
          </div>

          {/* Budget Ranges */}
          <div className="charts-grid" style={{ marginBottom: 'var(--space-2xl)' }}>
            <BarChartBlock
              title="💰 Budget Ranges"
              data={d.budgetRanges}
              colorStart="var(--clr-success)"
              colorEnd="var(--clr-gold)"
            />

            {/* Thumbs breakdown */}
            <div className="chart-card">
              <h3>👍 Feedback Breakdown</h3>
              {d.totalFeedback === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-xl)' }}>
                  <div style={{ fontSize: '2rem' }}>💬</div>
                  <p style={{ fontSize: 'var(--text-sm)' }}>No feedback yet</p>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 'var(--space-xl)' }}>
                    <div className="bar-item">
                      <span className="bar-label">👍 Positive</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{
                          width: `${d.totalFeedback ? (d.thumbsUp / d.totalFeedback * 100) : 0}%`,
                          background: 'var(--clr-success)'
                        }} />
                      </div>
                      <span className="bar-value">{d.thumbsUp}</span>
                    </div>
                    <div className="bar-item">
                      <span className="bar-label">👎 Negative</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{
                          width: `${d.totalFeedback ? (d.thumbsDown / d.totalFeedback * 100) : 0}%`,
                          background: 'var(--clr-error)'
                        }} />
                      </div>
                      <span className="bar-value">{d.thumbsDown}</span>
                    </div>
                  </div>
                  {d.avgRating && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-md)', background: 'var(--clr-cream)', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: '2rem', color: 'var(--clr-gold)' }}>
                        {'★'.repeat(Math.round(d.avgRating))}{'☆'.repeat(5 - Math.round(d.avgRating))}
                      </div>
                      <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--clr-wood-dark)', fontFamily: 'var(--font-display)' }}>
                        {d.avgRating} / 5
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>Average Rating</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Best & Low Rated */}
          <div className="charts-grid">
            {/* Best Rated */}
            <div className="chart-card">
              <h3>🏆 Best Rated Outputs</h3>
              {d.bestRated?.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                  <p style={{ fontSize: 'var(--text-sm)' }}>No rated outputs yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                  {d.bestRated?.map((g, i) => (
                    <div key={g.id} style={{
                      display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
                      padding: 'var(--space-sm) var(--space-md)',
                      background: i === 0 ? 'rgba(201,169,78,0.1)' : 'var(--clr-cream)',
                      borderRadius: 'var(--radius-md)',
                      border: i === 0 ? '1px solid rgba(201,169,78,0.3)' : '1px solid var(--clr-beige)',
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--clr-wood-dark)' }}>
                          {g.roomType}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>
                          {g.colourPreference} · ₹{Number(g.budget).toLocaleString('en-IN')}
                        </div>
                      </div>
                      <span style={{ color: 'var(--clr-gold)', fontWeight: 700 }}>★ {g.avgRating}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Low Rated */}
            <div className="chart-card">
              <h3>⚠️ Low Rated (Needs Improvement)</h3>
              {d.lowRated?.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                  <p style={{ fontSize: 'var(--text-sm)' }}>No low-rated outputs.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                  {d.lowRated?.map((g, i) => (
                    <div key={g.id} style={{
                      display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
                      padding: 'var(--space-sm) var(--space-md)',
                      background: 'rgba(155, 53, 53, 0.06)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid rgba(155, 53, 53, 0.15)',
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--clr-wood-dark)' }}>
                          {g.roomType}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>
                          {g.colourPreference} · {g.feedbackCount} feedback
                        </div>
                      </div>
                      <span style={{ color: 'var(--clr-error)', fontWeight: 700 }}>★ {g.avgRating}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
