import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FlaskConical, ArrowRight, Trash2, BarChart2, Clock, Filter } from 'lucide-react'

// Mock history data
const MOCK_HISTORY = [
  { id: 'exp_001', algorithm: 'Random Forest', type: 'Classification', dataset: 'iris.csv', accuracy: '0.9647', date: '2024-03-15 14:22', status: 'complete', color: '#00e5c3' },
  { id: 'exp_002', algorithm: 'Linear Regression', type: 'Regression', dataset: 'housing.csv', accuracy: '0.8812', date: '2024-03-14 09:45', status: 'complete', color: '#6c8eff' },
  { id: 'exp_003', algorithm: 'K-Means', type: 'Clustering', dataset: 'customers.csv', accuracy: '0.7234', date: '2024-03-13 16:08', status: 'complete', color: '#ff6b35' },
  { id: 'exp_004', algorithm: 'XGBoost', type: 'Classification', dataset: 'titanic.csv', accuracy: '0.8910', date: '2024-03-12 11:30', status: 'complete', color: '#00e5c3' },
  { id: 'exp_005', algorithm: 'SVM', type: 'Classification', dataset: 'wine.csv', accuracy: '0.9333', date: '2024-03-11 15:17', status: 'complete', color: '#a78bfa' },
]

const METRIC_LABELS = { Classification: 'Accuracy', Regression: 'R² Score', Clustering: 'Silhouette' }

export default function HistoryPage() {
  const [filter, setFilter] = useState('All')
  const [history, setHistory] = useState(MOCK_HISTORY)

  const filtered = filter === 'All' ? history : history.filter(e => e.type === filter)

  const handleDelete = (id) => {
    setHistory(h => h.filter(e => e.id !== id))
  }

  return (
    <div className="min-h-screen pt-20 px-4 pb-16 relative">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-50 pointer-events-none" />
      <div className="orb w-[400px] h-[400px] top-20 left-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(108,142,255,0.07) 0%, transparent 70%)' }} />

      <div className="max-w-5xl mx-auto relative">
        <div className="pt-10 mb-8 animate-fade-up" style={{ animationFillMode: 'both' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-3xl font-700 text-text mb-1">Experiment History</h1>
              <p className="text-subtle text-sm">{history.length} experiments saved</p>
            </div>
            <Link to="/upload" className="btn-accent flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-500">
              <FlaskConical size={14} /> New Experiment
            </Link>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 mb-6 animate-fade-up delay-100" style={{ animationFillMode: 'both' }}>
          <Filter size={13} className="text-muted" />
          {['All', 'Classification', 'Regression', 'Clustering'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm transition-all duration-200 ${
                filter === f
                  ? 'bg-accent/15 text-accent border border-accent/25'
                  : 'text-muted hover:text-subtle btn-ghost'
              }`}>
              {f}
            </button>
          ))}
        </div>

        {/* Experiments list */}
        {filtered.length === 0 ? (
          <div className="panel-card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'rgba(108,142,255,0.08)', border: '1px solid rgba(108,142,255,0.15)' }}>
              <FlaskConical size={24} style={{ color: '#6c8eff' }} />
            </div>
            <h3 className="font-display font-600 text-text mb-2">No experiments yet</h3>
            <p className="text-subtle text-sm mb-5">Your completed ML training runs will appear here</p>
            <Link to="/upload" className="btn-accent inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm">
              Train your first model <ArrowRight size={13} />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((exp, i) => (
              <div key={exp.id}
                className="panel-card shimmer-card p-5 flex items-center gap-5 group hover:border-accent/20 transition-all duration-200 animate-fade-up"
                style={{ animationDelay: `${i * 0.07}s`, animationFillMode: 'both' }}>
                {/* Status dot */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${exp.color}12`, border: `1px solid ${exp.color}25` }}>
                  <BarChart2 size={18} style={{ color: exp.color }} />
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-display font-600 text-text">{exp.algorithm}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{ background: `${exp.color}15`, color: exp.color, border: `1px solid ${exp.color}25` }}>
                      {exp.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="font-mono">{exp.dataset}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Clock size={10} />{exp.date}</span>
                    <span>·</span>
                    <span className="font-mono">ID: {exp.id}</span>
                  </div>
                </div>

                {/* Metric */}
                <div className="text-right hidden sm:block">
                  <div className="font-display font-700 text-xl" style={{ color: exp.color }}>{exp.accuracy}</div>
                  <div className="text-muted text-xs">{METRIC_LABELS[exp.type]}</div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Link to={`/results/${exp.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-500 transition-all"
                    style={{ background: 'rgba(108,142,255,0.1)', color: '#6c8eff', border: '1px solid rgba(108,142,255,0.2)' }}>
                    View <ArrowRight size={11} />
                  </Link>
                  <button onClick={() => handleDelete(exp.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-red-400 hover:bg-red-400/10 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary stats */}
        {history.length > 0 && (
          <div className="mt-8 grid grid-cols-3 gap-4 animate-fade-up delay-300" style={{ animationFillMode: 'both' }}>
            {[
              { label: 'Total Runs', value: history.length, color: '#6c8eff' },
              { label: 'Best Score', value: Math.max(...history.map(e => parseFloat(e.accuracy))).toFixed(4), color: '#00e5c3' },
              { label: 'Algorithms Used', value: new Set(history.map(e => e.algorithm)).size, color: '#ff6b35' },
            ].map(({ label, value, color }) => (
              <div key={label} className="panel-card p-5 text-center">
                <div className="font-display text-2xl font-800 mb-1" style={{ color }}>{value}</div>
                <div className="text-muted text-xs">{label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
