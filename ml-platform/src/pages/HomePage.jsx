import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Shield, BarChart3, Brain, ChevronRight, Layers, GitBranch, Activity } from 'lucide-react'

const features = [
  { icon: Brain, label: 'Smart Preprocessing', desc: 'Auto-cleans, encodes, and scales your data based on the algorithm selected.', color: 'var(--accent)' },
  { icon: Zap, label: '10 ML Algorithms', desc: 'From linear regression to XGBoost — all configured and ready to train.', color: 'var(--neon)' },
  { icon: BarChart3, label: 'Rich Visualizations', desc: 'Heatmaps, confusion matrices, residual plots — generated instantly.', color: '#ff6b35' },
  { icon: Shield, label: 'Experiment History', desc: 'Every run is saved. Compare experiments and track your progress.', color: 'var(--ember)' },
]

const algorithms = [
  'Linear Regression', 'Logistic Regression', 'Decision Tree', 'Random Forest',
  'K-Nearest Neighbors', 'Support Vector Machine', 'Naive Bayes', 'K-Means', 'PCA', 'XGBoost'
]

const stats = [
  { val: '10', label: 'ML Algorithms' },
  { val: '3', label: 'Problem Types' },
  { val: '∞', label: 'Experiments' },
  { val: '100%', label: 'Auto Pipeline' },
]

const stepColors = ['var(--accent)', 'var(--neon)', '#ff6b35']

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ── Background layers ── */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-100" />
        <div className="orb w-[600px] h-[600px] top-[-200px] left-[-200px]"
          style={{ background: 'radial-gradient(circle, var(--orb-1) 0%, transparent 70%)' }} />
        <div className="orb w-[500px] h-[500px] top-[30%] right-[-150px]"
          style={{ background: 'radial-gradient(circle, var(--orb-2) 0%, transparent 70%)' }} />
        <div className="orb w-[400px] h-[400px] bottom-[-100px] left-[30%]"
          style={{ background: 'radial-gradient(circle, rgba(255,107,53,0.06) 0%, transparent 70%)' }} />
      </div>

      {/* ── Hero ── */}
      <section className="relative px-6 pb-24 pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.02fr_.98fr]">

          <div className="text-center lg:text-left">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 mb-8 animate-fade-up"
            style={{ animationFillMode: 'both' }}>
            <span className="badge-accent">v1.0 — Now Live</span>
            <span className="text-muted text-xs">No ML expertise required</span>
          </div>

          {/* Headline */}
          <h1
            className="mb-6 text-[clamp(3rem,7vw,6.4rem)] font-bold leading-[0.9] tracking-[-.06em] animate-fade-up delay-100"
            style={{ animationFillMode: 'both' }}>
            <span className="text-text">Train ML models</span>
            <br />
            <span style={{
              background: 'var(--gradient-hero)',
              backgroundSize: '200% 100%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              animation: 'shimmer 3s linear infinite'
            }}>
              without the pain
            </span>
          </h1>

          <p className="text-subtle mx-auto mb-10 max-w-2xl text-lg leading-relaxed animate-fade-up delay-200 md:text-xl lg:mx-0"
            style={{ animationFillMode: 'both' }}>
            Upload your dataset, choose an algorithm, and get fully trained models with evaluation metrics,
            visualizations, and plain-english explanations — in under a minute.
          </p>

          {/* CTA */}
          <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-up delay-300 lg:justify-start"
            style={{ animationFillMode: 'both' }}>
            <Link to="/signup"
              className="btn-accent flex items-center gap-2 px-7 py-3.5 rounded-xl text-[15px] font-semibold">
              Start Training Free
              <ArrowRight size={16} />
            </Link>
            <Link to="/login"
              className="btn-ghost flex items-center gap-2 px-6 py-3.5 rounded-xl text-[15px]">
              Sign In
              <ChevronRight size={14} />
            </Link>
          </div>

          {/* Stats bar */}
          <div className="mt-14 grid w-full grid-cols-2 overflow-hidden rounded-2xl border border-border bg-panel/40 animate-fade-up delay-400 sm:inline-grid sm:w-auto sm:grid-cols-4"
            style={{ animationFillMode: 'both' }}>
            {stats.map((s, i) => (
              <div key={i}
                className={`flex flex-col items-center gap-0.5 px-6 py-4 sm:px-7 ${i < stats.length - 1 ? 'sm:border-r sm:border-border' : ''} ${i < 2 ? 'border-b border-border sm:border-b-0' : ''}`}>
                <span className="font-bold text-2xl text-accent">{s.val}</span>
                <span className="text-muted text-xs">{s.label}</span>
              </div>
            ))}
          </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl animate-fade-up delay-300" style={{ animationFillMode: 'both' }}>
            <div className="absolute -inset-8 rounded-full bg-accent/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-[var(--card-bg)] p-3 shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-400/80"/><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80"/><span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80"/></div>
                <span className="font-mono text-[10px] uppercase tracking-[.18em] text-muted">Experiment workspace</span>
                <span className="flex items-center gap-1.5 text-[10px] text-neon"><span className="h-1.5 w-1.5 rounded-full bg-neon shadow-[0_0_8px_var(--neon)]"/> Ready</span>
              </div>
              <div className="grid gap-3 p-3 sm:grid-cols-[.8fr_1.2fr]">
                <div className="space-y-3">
                  <div className="rounded-2xl border border-border bg-surface/40 p-4">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-muted">Pipeline</p>
                    {[['01','Dataset uploaded','#60a5fa'],['02','Random Forest','#22d3ee'],['03','Model trained','#818cf8']].map(([n,label,color],i)=><div key={label} className="relative flex items-center gap-3 py-2.5"><span className="flex h-7 w-7 items-center justify-center rounded-lg font-mono text-[10px]" style={{color,background:`${color}14`,border:`1px solid ${color}30`}}>{n}</span><span className="text-xs text-subtle">{label}</span>{i<2&&<span className="absolute left-[13px] top-[34px] h-3 w-px bg-border"/>}</div>)}
                  </div>
                  <div className="rounded-2xl border border-border bg-surface/40 p-4"><p className="text-[10px] uppercase tracking-[.16em] text-muted">Training time</p><p className="mt-2 font-mono text-2xl font-bold text-text">08.42<span className="ml-1 text-xs font-normal text-muted">sec</span></p></div>
                </div>
                <div className="rounded-2xl border border-border bg-surface/40 p-5">
                  <div className="flex items-start justify-between"><div><p className="text-[10px] uppercase tracking-[.16em] text-muted">Model accuracy</p><p className="mt-1 text-3xl font-bold text-text">94.8%</p></div><span className="badge-neon">+6.2%</span></div>
                  <div className="mt-7 flex h-36 items-end gap-2">
                    {[42,58,48,72,63,84,76,94,88,98].map((h,i)=><div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600/30 to-cyan-400" style={{height:`${h}%`,opacity:.52+i*.045}} />)}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4"><span className="text-xs text-muted">Validation score</span><span className="font-mono text-sm text-neon">0.9482</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Algorithm ticker ── */}
      <section className="relative py-6 overflow-hidden border-y border-border/50">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'linear-gradient(90deg, var(--bg) 0%, transparent 10%, transparent 90%, var(--bg) 100%)',
          zIndex: 1
        }} />
        <div style={{
          display: 'flex', gap: '24px',
          animation: 'scroll 20s linear infinite',
          width: 'max-content'
        }}>
          {[...algorithms, ...algorithms].map((algo, i) => (
            <div key={i} className="flex items-center gap-2 whitespace-nowrap">
              <Activity size={12} style={{
                color: i % 3 === 0 ? 'var(--accent)' : i % 3 === 1 ? 'var(--neon)' : '#ff6b35'
              }} />
              <span className="text-subtle text-sm font-mono">{algo}</span>
            </div>
          ))}
        </div>
        <style>{`
          @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        `}</style>
      </section>

      {/* ── Features ── */}
      <section className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="badge-accent inline-block mb-4">What you get</p>
            <h2 className="text-4xl md:text-5xl font-bold text-text">
              Everything automated.<br />
              <span className="text-subtle font-normal">Nothing to configure.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, label, desc, color }, i) => (
              <div key={i} className="panel-card shimmer-card p-6 group hover:-translate-y-1 transition-all duration-300">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                  style={{ background: `color-mix(in srgb, ${color} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 25%, transparent)` }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <h3 className="font-semibold text-text text-[15px] mb-2">{label}</h3>
                <p className="text-subtle text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="badge-neon inline-block mb-4">The flow</p>
            <h2 className="text-4xl md:text-5xl font-bold text-text">Three steps to results</h2>
          </div>

          <div className="relative">
            {/* connector line */}
            <div className="absolute top-10 left-[calc(16.67%)] right-[calc(16.67%)] h-[1px] hidden md:block"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(96,165,250,0.35), rgba(34,211,238,0.35), transparent)' }} />

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { step: '01', icon: Layers,     title: 'Upload dataset',    desc: 'Drag & drop CSV, JSON, or Excel. See an instant preview with column info and missing value counts.' },
                { step: '02', icon: GitBranch,  title: 'Choose & configure', desc: 'Select from 10 algorithms. Pick your target column, problem type, and optional hyperparameters.' },
                { step: '03', icon: BarChart3,  title: 'Train & explore',   desc: 'The pipeline runs automatically. Review metrics, charts, cleaned data, and plain-english summaries.' },
              ].map(({ step, icon: Icon, title, desc }, i) => (
                <div key={i} className="flex flex-col items-center text-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-2xl flex items-center justify-center animate-float"
                      style={{
                        background: `color-mix(in srgb, ${stepColors[i]} 10%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${stepColors[i]} 22%, transparent)`,
                        animationDelay: `${i * 1.5}s`
                      }}>
                      <Icon size={28} style={{ color: stepColors[i] }} />
                    </div>
                    <span className="absolute -top-2 -right-2 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded"
                      style={{
                        background: `color-mix(in srgb, ${stepColors[i]} 14%, transparent)`,
                        color: stepColors[i],
                        border: `1px solid color-mix(in srgb, ${stepColors[i]} 25%, transparent)`
                      }}>{step}</span>
                  </div>
                  <h3 className="font-semibold text-text text-lg">{title}</h3>
                  <p className="text-subtle text-sm leading-relaxed max-w-xs">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA bottom ── */}
      <section className="relative py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="panel-card neon-border p-12 shimmer-card">
            <h2 className="text-4xl font-bold text-text mb-4">Ready to experiment?</h2>
            <p className="text-subtle mb-8">Create a free account and run your first model in minutes.</p>
            <Link to="/signup"
              className="btn-accent inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-base">
              Get started — it's free
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          BUILT BY / FOUNDER SECTION
      ══════════════════════════════════════════════ */}
      <section className="relative py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="built-by-card">
            <div className="p-10 md:p-14 relative">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">

                {/* ── Avatar column ── */}
                <div className="flex-shrink-0 flex flex-col items-center gap-3">
                  <div className="built-by-avatar w-24 h-24 text-[1.6rem] animate-float">
                    AJ
                  </div>
                  <span className="built-by-role">Founder</span>
                </div>

                {/* ── Content column ── */}
                <div className="flex-1 min-w-0 text-center md:text-left flex flex-col gap-4">

                  {/* "Built by" label */}
                  <div className="flex items-center gap-2 justify-center md:justify-start">
                    <span className="built-by-dot" />
                    <span className="built-by-label">Built By</span>
                  </div>

                  {/* Name */}
                  <h2 className="built-by-name m-0"
                    style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)' }}>
                    Ananya Jain
                  </h2>

                  {/* Tagline */}
                  <p className="built-by-tagline m-0"
                    style={{ fontSize: 'clamp(1rem, 2.5vw, 1.2rem)' }}>
                    I learn the machines, so you can master them.
                  </p>

                  {/* Description */}
                  <p className="built-by-desc m-0 text-sm max-w-xl mx-auto md:mx-0">
                    NeuralFlow was built from scratch to make machine learning feel less scary
                    and more exciting — for every student, every curious mind, and every
                    builder who ever stared at a dataset wondering where to begin.
                  </p>

                  {/* Contact pills */}
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start mt-2">

                    <a href="mailto:ananyajain2103@gmail.com" className="built-by-pill">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2"/>
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                      </svg>
                      ananyajain2103@gmail.com
                    </a>

                    <a href="https://instagram.com/btw.its.ananyaa" target="_blank" rel="noreferrer"
                      className="built-by-pill">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                        <circle cx="12" cy="12" r="4"/>
                        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                      </svg>
                      btw.its.ananyaa
                    </a>

                    <a href="https://github.com/ananya-ctrl" target="_blank" rel="noreferrer"
                      className="built-by-pill">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
                      </svg>
                      ananya-ctrl
                    </a>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-8 px-6 transition-all duration-300"
        style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'var(--gradient-btn)' }}>
                <span className="text-white text-xs font-bold">N</span>
              </div>
              <span className="font-bold text-lg text-text">
                Neural<span className="text-accent">Flow</span>
              </span>
            </div>

            <p className="text-xs text-center text-muted">
              Built with ❤️ by <span className="text-accent font-semibold">Ananya Jain</span> · ML Algorithm Platform for Everyone
            </p>

            <div className="flex items-center gap-4">
              <a href="mailto:ananyajain2103@gmail.com"
                className="text-xs text-subtle hover:text-text transition-colors duration-200">Contact</a>
              <span className="text-border">·</span>
              <a href="https://github.com/ananya-ctrl" target="_blank" rel="noreferrer"
                className="text-xs text-subtle hover:text-text transition-colors duration-200">GitHub</a>
              <span className="text-border">·</span>
              <a href="https://instagram.com/btw.its.ananyaa" target="_blank" rel="noreferrer"
                className="text-xs text-subtle hover:text-text transition-colors duration-200">Instagram</a>
            </div>

          </div>
        </div>
      </footer>
    </div>
  )
}
