import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, X, ChevronDown, ChevronRight, Play, AlertCircle, Check } from 'lucide-react'
import StepProgress from '../components/common/StepProgress'
import { ShimmerTable } from '../components/common/Shimmer'
import toast from 'react-hot-toast'

const ALGORITHMS = {
  Classification: [
    { id: 'logistic_regression', name: 'Logistic Regression', desc: 'Great baseline classifier' },
    { id: 'decision_tree', name: 'Decision Tree', desc: 'Interpretable, no scaling needed' },
    { id: 'random_forest', name: 'Random Forest', desc: 'Powerful ensemble method' },
    { id: 'knn', name: 'K-Nearest Neighbors', desc: 'Distance-based, needs scaling' },
    { id: 'svm', name: 'Support Vector Machine', desc: 'Effective in high dimensions' },
    { id: 'naive_bayes', name: 'Naive Bayes', desc: 'Fast probabilistic classifier' },
    { id: 'xgboost', name: 'XGBoost', desc: 'High-performance boosted trees' },
  ],
  Regression: [
    { id: 'linear_regression', name: 'Linear Regression', desc: 'Predict continuous values' },
    { id: 'decision_tree', name: 'Decision Tree', desc: 'Non-linear regression' },
    { id: 'random_forest', name: 'Random Forest', desc: 'Ensemble regression' },
    { id: 'knn', name: 'KNN Regressor', desc: 'Neighbor-based prediction' },
    { id: 'xgboost', name: 'XGBoost', desc: 'Gradient boosted regression' },
  ],
  Clustering: [
    { id: 'kmeans', name: 'K-Means', desc: 'Partition into K clusters' },
    { id: 'pca', name: 'PCA', desc: 'Dimensionality reduction' },
  ],
}

const HYPERPARAMS = {
  random_forest: [
    { key: 'n_estimators', label: 'Number of Trees', type: 'number', default: 100, min: 10, max: 500, hint: 'More trees = more accuracy but slower' },
    { key: 'max_depth', label: 'Max Depth', type: 'number', default: 10, min: 1, max: 50, hint: 'Limits how deep each tree grows' },
    { key: 'criterion', label: 'Criterion', type: 'select', options: ['gini', 'entropy'], default: 'gini', hint: 'How purity of splits is measured' },
  ],
  knn: [
    { key: 'n_neighbors', label: 'Neighbors (K)', type: 'number', default: 5, min: 1, max: 50, hint: 'Number of nearest neighbors to use' },
    { key: 'metric', label: 'Distance Metric', type: 'select', options: ['euclidean', 'manhattan', 'minkowski'], default: 'euclidean', hint: 'How distance between points is computed' },
  ],
  svm: [
    { key: 'kernel', label: 'Kernel', type: 'select', options: ['rbf', 'linear', 'poly', 'sigmoid'], default: 'rbf', hint: 'Maps data to higher dimension' },
    { key: 'C', label: 'Regularization (C)', type: 'number', default: 1.0, min: 0.01, max: 100, step: 0.1, hint: 'Higher C = less regularization' },
  ],
  decision_tree: [
    { key: 'max_depth', label: 'Max Depth', type: 'number', default: 5, min: 1, max: 30, hint: 'Deeper = more complex model' },
    { key: 'criterion', label: 'Criterion', type: 'select', options: ['gini', 'entropy'], default: 'gini', hint: 'Splitting criterion' },
  ],
  logistic_regression: [
    { key: 'solver', label: 'Solver', type: 'select', options: ['lbfgs', 'liblinear', 'saga'], default: 'lbfgs', hint: 'Optimization algorithm' },
    { key: 'max_iter', label: 'Max Iterations', type: 'number', default: 200, min: 50, max: 2000, hint: 'Convergence iterations' },
  ],
  kmeans: [
    { key: 'n_clusters', label: 'Number of Clusters (K)', type: 'number', default: 3, min: 2, max: 20, hint: 'How many groups to find' },
    { key: 'init', label: 'Initialization', type: 'select', options: ['k-means++', 'random'], default: 'k-means++', hint: 'How initial centroids are chosen' },
  ],
  pca: [
    { key: 'n_components', label: 'Components', type: 'number', default: 2, min: 1, max: 50, hint: 'Dimensions to reduce to' },
  ],
}

const STEPS = ['Upload', 'Preview', 'Configure', 'Train']

function generateMockPreview(filename) {
  const isIris = filename.toLowerCase().includes('iris')
  const isTitanic = filename.toLowerCase().includes('titanic')
  const cols = isIris
    ? ['sepal_length', 'sepal_width', 'petal_length', 'petal_width', 'species']
    : isTitanic
      ? ['PassengerId', 'Survived', 'Pclass', 'Name', 'Sex', 'Age', 'SibSp', 'Parch', 'Fare']
      : ['feature_1', 'feature_2', 'feature_3', 'feature_4', 'target']
  return {
    rows: Math.floor(Math.random() * 800) + 150,
    columns: cols.length,
    column_names: cols,
    dtypes: Object.fromEntries(cols.map((c, i) => [c, i === cols.length - 1 ? 'object' : i < 2 ? 'float64' : 'int64'])),
    missing: Object.fromEntries(cols.map(c => [c, Math.floor(Math.random() * 8)])),
    preview: Array.from({ length: 8 }, (_, r) =>
      Object.fromEntries(cols.map(c => [c, Math.random() > 0.6 ? (Math.random() * 10).toFixed(2) : Math.floor(Math.random() * 100)]))
    ),
  }
}

export default function UploadPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loadingPreview, setLoadingPreview] = useState(false)

  const [config, setConfig] = useState({
    problemType: 'Classification',
    algorithm: '',
    targetColumn: '',
    hyperparams: {},
    showHyperparams: false,
  })
  const [training, setTraining] = useState(false)

  const onDrop = useCallback(async (accepted) => {
    if (!accepted.length) return
    const f = accepted[0]
    if (!['text/csv', 'application/json', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(f.type) && !f.name.endsWith('.csv') && !f.name.endsWith('.json') && !f.name.endsWith('.xlsx')) {
      toast.error('Please upload a CSV, JSON, or Excel file')
      return
    }
    setFile(f)
    setLoadingPreview(true)
    setStep(1)
    await new Promise(r => setTimeout(r, 1600))
    const mock = generateMockPreview(f.name)
    setPreview(mock)
    setConfig(c => ({ ...c, targetColumn: mock.column_names[mock.column_names.length - 1] }))
    setLoadingPreview(false)
    toast.success('Dataset loaded successfully')
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/json': ['.json'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
  })

  const handleAlgoSelect = (algoId) => {
    const defaults = {}
    HYPERPARAMS[algoId]?.forEach(p => { defaults[p.key] = p.default })
    setConfig(c => ({ ...c, algorithm: algoId, hyperparams: defaults }))
    if (step < 2) setStep(2)
  }

  const handleTrain = async () => {
    if (!config.algorithm) { toast.error('Please select an algorithm'); return }
    if (config.problemType !== 'Clustering' && !config.targetColumn) { toast.error('Please select a target column'); return }
    setTraining(true)
    setStep(3)
    toast('Training started — this may take a moment...', { icon: '⚡' })
    await new Promise(r => setTimeout(r, 2500))
    const expId = 'exp_' + Date.now()
    sessionStorage.setItem('experiment_' + expId, JSON.stringify({
      file: file?.name, config, preview, timestamp: new Date().toISOString()
    }))
    navigate('/results/' + expId)
  }

  const selectedAlgo = Object.values(ALGORITHMS).flat().find(a => a.id === config.algorithm)
  const hyperparamDefs = HYPERPARAMS[config.algorithm] || []

  // Color-aware helpers — readable in both light and dark
  const problemColors = { Classification: 'var(--accent)', Regression: 'var(--neon)', Clustering: '#ff6b35' }

  return (
    <div className="min-h-screen pt-20 px-4 pb-16 relative">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-50 pointer-events-none" />
      <div className="orb w-[400px] h-[400px] top-20 right-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--orb-2) 0%, transparent 70%)' }} />

      <div className="max-w-6xl mx-auto relative">
        {/* Header */}
        <div className="pt-10 mb-8 animate-fade-up" style={{ animationFillMode: 'both' }}>
          <h1 className="text-3xl font-bold text-text mb-1">New Experiment</h1>
          <p className="text-subtle">Upload your dataset and configure the ML pipeline</p>
        </div>

        {/* Step progress */}
        <div className="mb-8 overflow-x-auto">
          <StepProgress steps={STEPS} currentStep={step} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* LEFT: Upload + Preview */}
          <div className="lg:col-span-2 space-y-6">

            {/* Upload zone */}
            <div className="panel-card p-1 animate-fade-up" style={{ animationFillMode: 'both' }}>
              <div {...getRootProps()} className={`relative rounded-xl p-8 cursor-pointer transition-all duration-300 text-center ${
                isDragActive
                  ? 'border-2 border-dashed border-accent bg-accent/5'
                  : 'border-2 border-dashed border-border hover:border-accent/40 hover:bg-accent/[0.03]'
              }`}>
                <input {...getInputProps()} />

                {file ? (
                  <div className="flex items-center justify-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.25)' }}>
                      <FileText size={22} className="text-neon" />
                    </div>
                    <div className="text-left">
                      <p className="text-text font-medium">{file.name}</p>
                      <p className="text-subtle text-sm">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(34,211,238,0.15)', border: '1px solid rgba(34,211,238,0.3)' }}>
                      <Check size={12} className="text-neon" />
                    </div>
                    <button onClick={e => { e.stopPropagation(); setFile(null); setPreview(null); setStep(0) }}
                      className="ml-2 text-muted hover:text-subtle transition-colors">
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center animate-float"
                      style={{ background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.15)' }}>
                      <Upload size={28} className="text-accent" />
                    </div>
                    <p className="text-text font-medium mb-1">
                      {isDragActive ? 'Drop it here!' : 'Drag & drop your dataset'}
                    </p>
                    <p className="text-muted text-sm mb-3">or click to browse files</p>
                    <div className="flex items-center justify-center gap-2">
                      {['CSV', 'JSON', 'Excel'].map(f => (
                        <span key={f} className="badge-accent text-[10px]">{f}</span>
                      ))}
                    </div>
                    <p className="text-muted text-xs mt-2">Maximum file size: 50 MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Dataset Preview */}
            {(loadingPreview || preview) && (
              <div className="panel-card animate-fade-up" style={{ animationFillMode: 'both' }}>
                <div className="p-5 border-b border-border flex items-center justify-between">
                  <h2 className="font-semibold text-text">Dataset Preview</h2>
                  {preview && (
                    <div className="flex items-center gap-3">
                      <span className="badge-neon">{preview.rows} rows</span>
                      <span className="badge-accent">{preview.columns} columns</span>
                    </div>
                  )}
                </div>

                {loadingPreview ? (
                  <div className="p-5"><ShimmerTable rows={5} cols={5} /></div>
                ) : preview && (
                  <>
                    {/* Stats row */}
                    <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
                      {[
                        { label: 'Shape', value: `${preview.rows} × ${preview.columns}` },
                        { label: 'Missing Values', value: Object.values(preview.missing).reduce((a, b) => a + b, 0) },
                        { label: 'Columns', value: preview.columns },
                      ].map(({ label, value }) => (
                        <div key={label} className="p-4 text-center">
                          <div className="font-bold text-xl text-text">{value}</div>
                          <div className="text-muted text-xs mt-0.5">{label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Column info */}
                    <div className="p-5 border-b border-border">
                      <h3 className="text-subtle text-xs uppercase tracking-wider mb-3 font-medium">Column Information</h3>
                      <div className="flex flex-wrap gap-2">
                        {preview.column_names.map(col => (
                          <div key={col} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
                            style={{ background: 'var(--btn-ghost-bg)', border: '1px solid var(--border)' }}>
                            <span className="text-text text-xs font-mono">{col}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded"
                              style={{
                                background: preview.dtypes[col]?.includes('float') ? 'rgba(34,211,238,0.1)' :
                                  preview.dtypes[col]?.includes('int') ? 'rgba(96,165,250,0.1)' : 'rgba(255,107,53,0.1)',
                                color: preview.dtypes[col]?.includes('float') ? 'var(--neon)' :
                                  preview.dtypes[col]?.includes('int') ? 'var(--accent)' : '#ff6b35',
                              }}>
                              {preview.dtypes[col]}
                            </span>
                            {preview.missing[col] > 0 && (
                              <AlertCircle size={10} className="text-amber-400" title={`${preview.missing[col]} missing`} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Data table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="border-b border-border">
                            {preview.column_names.map(col => (
                              <th key={col} className="text-left p-3 text-subtle font-medium whitespace-nowrap">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {preview.preview.slice(0, 6).map((row, i) => (
                            <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-surface/30' : ''}`}>
                              {preview.column_names.map(col => (
                                <td key={col} className="p-3 text-subtle whitespace-nowrap">{String(row[col])}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Config panel */}
          <div className="space-y-5">

            {/* Problem type */}
            <div className="panel-card p-5 animate-fade-up delay-100" style={{ animationFillMode: 'both' }}>
              <h2 className="font-semibold text-text mb-4">Problem Type</h2>
              <div className="space-y-2">
                {Object.keys(ALGORITHMS).map(type => {
                  const color = problemColors[type]
                  const active = config.problemType === type
                  return (
                    <button key={type}
                      onClick={() => setConfig(c => ({ ...c, problemType: type, algorithm: '' }))}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200"
                      style={{
                        background: active ? `color-mix(in srgb, ${color} 10%, var(--card-bg))` : 'var(--btn-ghost-bg)',
                        border: active ? `1px solid color-mix(in srgb, ${color} 40%, transparent)` : '1px solid var(--border)',
                      }}>
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all duration-200"
                        style={{
                          background: active ? color : 'var(--muted)',
                          boxShadow: active ? `0 0 8px ${color}` : 'none'
                        }} />
                      <span className="text-sm font-medium" style={{ color: active ? color : 'var(--text)' }}>
                        {type}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Algorithm selector */}
            <div className="panel-card p-5 animate-fade-up delay-200" style={{ animationFillMode: 'both' }}>
              <h2 className="font-semibold text-text mb-4">Algorithm</h2>
              <div className="space-y-2">
                {ALGORITHMS[config.problemType].map(({ id, name, desc }) => {
                  const active = config.algorithm === id
                  return (
                    <button key={id} onClick={() => handleAlgoSelect(id)}
                      className="w-full flex items-start gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group"
                      style={{
                        background: active ? 'color-mix(in srgb, var(--accent) 10%, var(--card-bg))' : 'var(--btn-ghost-bg)',
                        border: active ? '1px solid color-mix(in srgb, var(--accent) 35%, transparent)' : '1px solid var(--border)',
                      }}>
                      {/* Radio dot */}
                      <div className="w-4 h-4 mt-0.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                        style={{
                          borderColor: active ? 'var(--accent)' : 'var(--muted)',
                          background: active ? 'var(--accent)' : 'transparent',
                        }}>
                        {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <div>
                        {/* ↓ This is the fix: use var(--text) when inactive so it's dark in light mode */}
                        <div className="text-sm font-medium"
                          style={{ color: active ? 'var(--accent)' : 'var(--text)' }}>
                          {name}
                        </div>
                        <div className="text-xs mt-0.5 text-muted">{desc}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Target column */}
            {preview && config.problemType !== 'Clustering' && (
              <div className="panel-card p-5 animate-fade-up delay-200" style={{ animationFillMode: 'both' }}>
                <h2 className="font-semibold text-text mb-1">Target Column</h2>
                <p className="text-muted text-xs mb-3">The column the model will predict</p>
                <div className="relative">
                  <select
                    value={config.targetColumn}
                    onChange={e => setConfig(c => ({ ...c, targetColumn: e.target.value }))}
                    className="input-field appearance-none pr-8 cursor-pointer">
                    <option value="">Select target column</option>
                    {preview.column_names.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                </div>
              </div>
            )}

            {/* Hyperparams */}
            {config.algorithm && hyperparamDefs.length > 0 && (
              <div className="panel-card p-5 animate-fade-up" style={{ animationFillMode: 'both' }}>
                <button
                  onClick={() => setConfig(c => ({ ...c, showHyperparams: !c.showHyperparams }))}
                  className="w-full flex items-center justify-between group">
                  <div>
                    <h2 className="font-semibold text-text">Hyperparameters</h2>
                    <p className="text-muted text-xs mt-0.5">Optional — defaults are usually fine</p>
                  </div>
                  <ChevronDown size={16} className={`text-muted transition-transform duration-200 ${config.showHyperparams ? 'rotate-180' : ''}`} />
                </button>

                {config.showHyperparams && (
                  <div className="mt-4 space-y-4 animate-fade-in">
                    {hyperparamDefs.map(({ key, label, type, options, min, max, step, hint }) => (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-subtle text-xs font-medium">{label}</label>
                          <span className="font-mono text-accent text-xs">{config.hyperparams[key]}</span>
                        </div>
                        {type === 'select' ? (
                          <div className="relative">
                            <select
                              value={config.hyperparams[key]}
                              onChange={e => setConfig(c => ({ ...c, hyperparams: { ...c.hyperparams, [key]: e.target.value } }))}
                              className="input-field text-sm appearance-none pr-8 cursor-pointer py-2">
                              {options.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                            <ChevronDown size={11} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                          </div>
                        ) : (
                          <input type="range" min={min} max={max} step={step || 1}
                            value={config.hyperparams[key]}
                            onChange={e => setConfig(c => ({ ...c, hyperparams: { ...c.hyperparams, [key]: Number(e.target.value) } }))}
                            className="w-full accent-accent cursor-pointer" />
                        )}
                        <p className="text-muted text-[10px] mt-1">{hint}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Train button */}
            <button onClick={handleTrain} disabled={!file || !config.algorithm || training}
              className={`w-full py-4 rounded-xl font-semibold text-[15px] flex items-center justify-center gap-2 transition-all duration-300 ${
                !file || !config.algorithm ? 'opacity-40 cursor-not-allowed btn-ghost' : 'btn-accent'
              }`}>
              {training ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Training model...
                </>
              ) : (
                <>
                  <Play size={16} fill="white" />
                  Train Model
                  {selectedAlgo && <span className="text-white/60 text-sm font-normal">({selectedAlgo.name})</span>}
                </>
              )}
            </button>

            {!file && (
              <p className="text-center text-muted text-xs flex items-center justify-center gap-1">
                <ChevronRight size={11} /> Upload a dataset to begin
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
