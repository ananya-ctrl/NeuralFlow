export default function StepProgress({ steps, currentStep }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => {
        const status = i < currentStep ? 'done' : i === currentStep ? 'active' : 'pending'
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-xs font-500 font-mono
                transition-all duration-500
                ${status === 'done' ? 'bg-neon/20 border border-neon/40 text-neon' :
                  status === 'active' ? 'bg-accent/20 border border-accent/50 text-accent animate-pulse2' :
                  'bg-surface border border-border text-muted'}
              `}>
                {status === 'done' ? '✓' : i + 1}
              </div>
              <span className={`text-[10px] whitespace-nowrap transition-colors duration-300 ${
                status === 'active' ? 'text-accent' :
                status === 'done' ? 'text-neon' : 'text-muted'
              }`}>
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-[1px] w-8 md:w-14 mx-1 mb-5 transition-all duration-500 ${
                i < currentStep ? 'bg-neon/40' : 'bg-border'
              }`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
