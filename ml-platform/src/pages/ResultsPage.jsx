import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  BarChart2, Target, Layers, Wand2, TrendingUp, CheckCircle2,
  ChevronDown, Download, ArrowLeft, RefreshCw, Info
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, LineChart, Line, Legend, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts'
import { ShimmerCard, ShimmerMetrics } from '../components/common/Shimmer'

// ── Mock result generators ──
function generateResults(expId) {
  const stored = sessionStorage.getItem('experiment_' + expId)
  const exp = stored ? JSON.parse(stored) : {}
  const config = exp.config || {}
  const algo = config.algorithm || 'random_forest'
  const type = config.problemType || 'Classification'

  const cleaningSteps = [
    `Removed ${Math.floor(Math.random() * 5)} duplicate rows`,
    `Filled ${Math.floor(Math.random() * 20) + 2} missing numerical values with column median`,
    `Encoded ${Math.floor(Math.random() * 3) + 1} categorical column(s) using Label Encoding`,
    type !== 'Clustering' ? 'Applied StandardScaler to numerical features' : 'Applied StandardScaler for K-Means',
    `Train-test split: 80% train (${Math.floor(Math.random() * 200) + 120} rows) / 20% test (${Math.floor(Math.random() * 50) + 30} rows)`,
  ].filter(Boolean)

  if (type === 'Classification') {
    const acc = (0.78 + Math.random() * 0.18).toFixed(4)
    const prec = (0.75 + Math.random() * 0.20).toFixed(4)
    const rec = (0.73 + Math.random() * 0.22).toFixed(4)
    const f1 = (2 * prec * rec / (Number(prec) + Number(rec))).toFixed(4)
    return {
      type: 'Classification', algo, config, cleaningSteps,
      metrics: { Accuracy: acc, Precision: prec, Recall: rec, 'F1-Score': f1 },
      confusionMatrix: [[42, 5], [8, 38]],
      featureImportance: [
        { name: 'feature_1', value: 0.31 }, { name: 'feature_2', value: 0.25 },
        { name: 'feature_3', value: 0.19 }, { name: 'feature_4', value: 0.15 },
        { name: 'feature_5', value: 0.10 },
      ],
      classReport: [
        { class: 'Class 0', precision: 0.84, recall: 0.89, f1: 0.86, support: 47 },
        { class: 'Class 1', precision: 0.88, recall: 0.83, f1: 0.85, support: 46 },
      ],
      interpretation: Number(acc) >= 0.90
        ? `Excellent performance! Your ${algo.replace('_',' ')} model achieved ${(acc*100).toFixed(1)}% accuracy. The model generalizes very well to unseen data.`
        : Number(acc) >= 0.80
          ? `Good results. Your model achieved ${(acc*100).toFixed(1)}% accuracy. Consider tuning hyperparameters or adding more data to push above 90%.`
          : `Moderate performance at ${(acc*100).toFixed(1)}% accuracy. Try feature engineering, a different algorithm, or balancing your classes if they're skewed.`,
    }
  } else if (type === 'Regression') {
    const r2 = (0.70 + Math.random() * 0.26).toFixed(4)
    const mse = (Math.random() * 50 + 5).toFixed(3)
    const rmse = (Math.sqrt(mse)).toFixed(3)
    const mae = (rmse * 0.8).toFixed(3)
    return {
      type: 'Regression', algo, config, cleaningSteps,
      metrics: { 'R² Score': r2, MSE: mse, RMSE: rmse, MAE: mae },
      actualVsPred: Array.from({ length: 20 }, (_, i) => {
        const actual = Math.random() * 100 + 20
        return { actual: actual.toFixed(1), predicted: (actual + (Math.random() - 0.5) * 20).toFixed(1) }
      }),
      featureImportance: [
        { name: 'feature_1', value: 0.38 }, { name: 'feature_2', value: 0.27 },
        { name: 'feature_3', value: 0.20 }, { name: 'feature_4', value: 0.15 },
      ],
      interpretation: `Your regression model explains ${(r2 * 100).toFixed(1)}% of the variance in the target variable (R² = ${r2}). ${Number(r2) >= 0.85 ? 'This is strong predictive power.' : 'Consider adding interaction features or trying ensemble methods to improve further.'}`,
    }
  } else {
    return {
      type: 'Clustering', algo, config, cleaningSteps,
      metrics: { 'Silhouette Score': (0.3 + Math.random() * 0.5).toFixed(4), Inertia: (Math.random() * 5000 + 1000).toFixed(1), Clusters: config.hyperparams?.n_clusters || 3 },
      clusters: Array.from({ length: config.hyperparams?.n_clusters || 3 }, (_, i) => ({
        name: `Cluster ${i + 1}`, size: Math.floor(Math.random() * 80) + 20,
        x: Math.random() * 10 - 5, y: Math.random() * 10 - 5,
      })),
      interpretation: `K-Means found ${config.hyperparams?.n_clusters || 3} distinct clusters in your data. The silhouette score indicates well-separated groups.`,
    }
  }
}

// ── Sub components ──
function MetricCard({ label, value, color = '#6c8eff', subtitle }) {
  return (
    <div className="panel-card shimmer-card p-5">
      <div className="text-muted text-xs mb-1 uppercase tracking-wider">{label}</div>
      <div className="font-display text-3xl font-800 mb-1" style={{ color }}>{value}</div>
      {subtitle && <div className="text-muted text-xs">{subtitle}</div>}
    </div>
  )
}

function Section({ title, icon: Icon, color = '#6c8eff', children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="panel-card overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full p-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
            <Icon size={16} style={{ color }} />
          </div>
          <span className="font-display font-600 text-text">{title}</span>
        </div>
        <ChevronDown size={16} className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="border-t border-border">{children}</div>}
    </div>
  )
}

const METRIC_COLORS = {
  Accuracy: '#00e5c3', Precision: '#6c8eff', Recall: '#ff6b35', 'F1-Score': '#a78bfa',
  'R² Score': '#00e5c3', MSE: '#ff6b35', RMSE: '#6c8eff', MAE: '#a78bfa',
  'Silhouette Score': '#00e5c3', Inertia: '#ff6b35', Clusters: '#6c8eff',
}

const CLUSTER_COLORS = ['#6c8eff', '#00e5c3', '#ff6b35', '#a78bfa', '#f59e0b']

export default function ResultsPage() {
  const { id } = useParams()
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setResults(generateResults(id))
      setLoading(false)
    }, 2200)
    return () => clearTimeout(timer)
  }, [id])

  if (loading) return (
    <div className="min-h-screen pt-20 px-4 pb-16">
      <div className="max-w-6xl mx-auto pt-10 space-y-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <div>
            <div className="text-text font-display font-600">Training model...</div>
            <div className="text-muted text-sm">Running the ML pipeline. This may take a moment.</div>
          </div>
        </div>
        {/* Animated pipeline steps */}
        <div className="panel-card p-6">
          <div className="space-y-3">
            {['Loading dataset', 'Cleaning data', 'Encoding features', 'Scaling values', 'Training model', 'Evaluating results', 'Generating charts'].map((step, i) => (
              <div key={step} className="flex items-center gap-3 animate-fade-up"
                style={{ animationDelay: `${i * 0.25}s`, animationFillMode: 'both' }}>
                <div className="w-5 h-5 rounded-full border border-accent/30 flex items-center justify-center"
                  style={{ animationDelay: `${i * 0.25}s` }}>
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
                </div>
                <span className="text-subtle text-sm">{step}</span>
              </div>
            ))}
          </div>
        </div>
        <ShimmerMetrics />
        <ShimmerCard rows={4} />
      </div>
    </div>
  )

  const { type, algo, cleaningSteps, metrics, interpretation, featureImportance, confusionMatrix, actualVsPred, classReport, clusters } = results

  return (
    <div className="min-h-screen pt-20 px-4 pb-16 relative">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-40 pointer-events-none" />
      <div className="orb w-[400px] h-[400px] top-20 right-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,229,195,0.06) 0%, transparent 70%)' }} />

      <div className="max-w-6xl mx-auto relative">
        {/* Header */}
        <div className="pt-10 mb-8 animate-fade-up" style={{ animationFillMode: 'both' }}>
          <Link to="/upload" className="inline-flex items-center gap-1.5 text-muted text-sm hover:text-subtle transition-colors mb-4">
            <ArrowLeft size={13} /> New experiment
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="badge-neon">Complete</span>
                <span className="badge-accent">{type}</span>
                <span className="text-muted text-xs font-mono">{id}</span>
              </div>
              <h1 className="font-display text-3xl font-700 text-text">
                {algo?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} Results
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-ghost flex items-center gap-2 px-4 py-2 rounded-lg text-sm">
                <RefreshCw size={13} /> Retrain
              </button>
              <button className="btn-accent flex items-center gap-2 px-4 py-2 rounded-lg text-sm">
                <Download size={13} /> Export
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {/* Metrics */}
          <div className="animate-fade-up delay-100" style={{ animationFillMode: 'both' }}>
            <h2 className="font-display font-600 text-subtle text-sm uppercase tracking-wider mb-3">Evaluation Metrics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(metrics).map(([label, value]) => (
                <MetricCard key={label} label={label} value={value} color={METRIC_COLORS[label] || '#6c8eff'} />
              ))}
            </div>
          </div>

          {/* Interpretation */}
          <div className="panel-card p-6 animate-fade-up delay-200" style={{ animationFillMode: 'both' }}>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(108,142,255,0.1)', border: '1px solid rgba(108,142,255,0.2)' }}>
                <Wand2 size={18} style={{ color: '#6c8eff' }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className="font-display font-600 text-text">Model Interpretation</h3>
                  <span className="badge-accent">Plain English</span>
                </div>
                <p className="text-subtle leading-relaxed">{interpretation}</p>
              </div>
            </div>
          </div>

          {/* Data Cleaning */}
          <Section title="Data Cleaning Steps" icon={CheckCircle2} color="#00e5c3" defaultOpen={false}>
            <div className="p-5 space-y-2">
              {cleaningSteps.map((step, i) => (
                <div key={i} className="flex items-center gap-3 animate-slide-in"
                  style={{ animationDelay: `${i * 0.06}s`, animationFillMode: 'both' }}>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(0,229,195,0.12)', border: '1px solid rgba(0,229,195,0.25)' }}>
                    <CheckCircle2 size={10} className="text-neon" />
                  </div>
                  <span className="text-subtle text-sm">{step}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Feature Importance */}
          {featureImportance && (
            <Section title="Feature Importance" icon={BarChart2} color="#6c8eff">
              <div className="p-5">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={featureImportance} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#8891aa', fontSize: 11, fontFamily: 'JetBrains Mono' }} domain={[0, 0.45]} />
                    <YAxis type="category" dataKey="name" tick={{ fill: '#8891aa', fontSize: 11, fontFamily: 'JetBrains Mono' }} width={80} />
                    <Tooltip
                      contentStyle={{ background: '#0d0f14', border: '1px solid #1e2330', borderRadius: 8, color: '#e8eaf0', fontFamily: 'DM Sans' }}
                      formatter={v => [(v * 100).toFixed(1) + '%', 'Importance']}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {featureImportance.map((_, i) => (
                        <Cell key={i} fill={`rgba(108,142,255,${0.9 - i * 0.12})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Section>
          )}

          {/* Classification: Confusion Matrix + Report */}
          {type === 'Classification' && confusionMatrix && (
            <Section title="Confusion Matrix & Class Report" icon={Target} color="#ff6b35">
              <div className="p-5 grid md:grid-cols-2 gap-6">
                {/* Confusion matrix */}
                <div>
                  <h3 className="text-subtle text-xs uppercase tracking-wider mb-3 font-500">Confusion Matrix</h3>
                  <div className="grid grid-cols-2 gap-1 max-w-[200px]">
                    {confusionMatrix.flat().map((val, i) => {
                      const isTP = i === 0, isTN = i === 3
                      return (
                        <div key={i} className="aspect-square flex flex-col items-center justify-center rounded-xl"
                          style={{
                            background: isTP || isTN ? 'rgba(0,229,195,0.12)' : 'rgba(255,107,53,0.08)',
                            border: `1px solid ${isTP || isTN ? 'rgba(0,229,195,0.2)' : 'rgba(255,107,53,0.15)'}`,
                          }}>
                          <span className="font-display text-2xl font-800"
                            style={{ color: isTP || isTN ? '#00e5c3' : '#ff6b35' }}>
                            {val}
                          </span>
                          <span className="text-[9px] text-muted mt-0.5">
                            {i === 0 ? 'TP' : i === 1 ? 'FN' : i === 2 ? 'FP' : 'TN'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Classification report */}
                <div>
                  <h3 className="text-subtle text-xs uppercase tracking-wider mb-3 font-500">Classification Report</h3>
                  <div className="space-y-3">
                    {classReport.map(({ class: cls, precision, recall, f1, support }) => (
                      <div key={cls}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-subtle text-xs">{cls}</span>
                          <span className="font-mono text-xs text-accent">F1: {f1.toFixed(2)}</span>
                        </div>
                        <div className="flex gap-1">
                          {[{ label: 'P', val: precision, color: '#6c8eff' }, { label: 'R', val: recall, color: '#00e5c3' }, { label: 'F1', val: f1, color: '#a78bfa' }].map(({ label, val, color }) => (
                            <div key={label} className="flex-1 h-1.5 rounded-full bg-border overflow-hidden">
                              <div className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${val * 100}%`, background: color }} />
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2 mt-1">
                          {[{ label: 'Prec', val: precision }, { label: 'Rec', val: recall }, { label: 'F1', val: f1 }].map(({ label, val }) => (
                            <span key={label} className="text-[9px] text-muted font-mono">{label}: {val.toFixed(2)}</span>
                          ))}
                          <span className="text-[9px] text-muted font-mono ml-auto">n={support}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* Regression: Actual vs Predicted */}
          {type === 'Regression' && actualVsPred && (
            <Section title="Actual vs Predicted" icon={TrendingUp} color="#00e5c3">
              <div className="p-5">
                <ResponsiveContainer width="100%" height={280}>
                  <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
                    <XAxis dataKey="actual" name="Actual" tick={{ fill: '#8891aa', fontSize: 11 }} label={{ value: 'Actual', position: 'insideBottom', offset: -5, fill: '#4a5270', fontSize: 11 }} />
                    <YAxis dataKey="predicted" name="Predicted" tick={{ fill: '#8891aa', fontSize: 11 }} label={{ value: 'Predicted', angle: -90, position: 'insideLeft', fill: '#4a5270', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#0d0f14', border: '1px solid #1e2330', borderRadius: 8, color: '#e8eaf0' }} />
                    <Scatter data={actualVsPred} fill="#00e5c3" fillOpacity={0.7} />
                  </ScatterChart>
                </ResponsiveContainer>
                <p className="text-center text-muted text-xs mt-2">Points close to the diagonal = good predictions</p>
              </div>
            </Section>
          )}

          {/* Clustering */}
          {type === 'Clustering' && clusters && (
            <Section title="Cluster Visualization" icon={Layers} color="#ff6b35">
              <div className="p-5">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-subtle text-xs uppercase tracking-wider mb-3 font-500">Cluster Sizes</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={clusters}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
                        <XAxis dataKey="name" tick={{ fill: '#8891aa', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#8891aa', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0d0f14', border: '1px solid #1e2330', borderRadius: 8, color: '#e8eaf0' }} />
                        <Bar dataKey="size" radius={[4, 4, 0, 0]}>
                          {clusters.map((_, i) => <Cell key={i} fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h3 className="text-subtle text-xs uppercase tracking-wider mb-3 font-500">Cluster Scatter (PCA 2D)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
                        <XAxis dataKey="x" type="number" name="PC1" tick={{ fill: '#8891aa', fontSize: 10 }} />
                        <YAxis dataKey="y" type="number" name="PC2" tick={{ fill: '#8891aa', fontSize: 10 }} />
                        <Tooltip contentStyle={{ background: '#0d0f14', border: '1px solid #1e2330', borderRadius: 8, color: '#e8eaf0' }} />
                        {clusters.map((cluster, i) => (
                          <Scatter key={i} name={cluster.name} data={[{ x: cluster.x, y: cluster.y }]}
                            fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} r={12} />
                        ))}
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* Model Summary */}
          <Section title="Model Training Summary" icon={Info} color="#a78bfa" defaultOpen={false}>
            <div className="p-5 grid md:grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Algorithm', value: algo?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) },
                { label: 'Problem Type', value: type },
                { label: 'Target Column', value: results.config?.targetColumn || '—' },
                { label: 'Train/Test Split', value: '80% / 20%' },
                { label: 'Experiment ID', value: id },
                ...Object.entries(results.config?.hyperparams || {}).map(([k, v]) => ({ label: k, value: String(v) })),
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted">{label}</span>
                  <span className="font-mono text-subtle text-xs">{value}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-2 animate-fade-up" style={{ animationFillMode: 'both' }}>
            <Link to="/upload" className="btn-accent flex items-center gap-2 px-6 py-3 rounded-xl font-500">
              New Experiment
            </Link>
            <Link to="/history" className="btn-ghost flex items-center gap-2 px-6 py-3 rounded-xl">
              View History
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
