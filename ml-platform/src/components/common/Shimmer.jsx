export function ShimmerBox({ className = '', height = 'h-4' }) {
  return <div className={`shimmer rounded-lg ${height} ${className}`} />
}

export function ShimmerCard({ rows = 3 }) {
  return (
    <div className="panel-card p-5 space-y-3">
      <ShimmerBox height="h-5" className="w-1/3" />
      {Array.from({ length: rows }).map((_, i) => (
        <ShimmerBox key={i} height="h-3" className={i % 2 === 0 ? 'w-full' : 'w-4/5'} />
      ))}
    </div>
  )
}

export function ShimmerTable({ rows = 5, cols = 5 }) {
  return (
    <div className="panel-card overflow-hidden">
      <div className="flex gap-px bg-border">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="flex-1 bg-panel p-3">
            <ShimmerBox height="h-3" />
          </div>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-px bg-border border-t border-border">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="flex-1 bg-surface p-3">
              <ShimmerBox height="h-3" className={Math.random() > 0.3 ? 'w-full' : 'w-2/3'} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function ShimmerMetrics() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="panel-card p-5 space-y-3">
          <ShimmerBox height="h-3" className="w-1/2" />
          <ShimmerBox height="h-8" className="w-2/3" />
          <ShimmerBox height="h-2" className="w-full" />
        </div>
      ))}
    </div>
  )
}

export function Spinner({ size = 20 }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div className="absolute inset-0 rounded-full border-2 border-border" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent animate-spin" />
    </div>
  )
}
