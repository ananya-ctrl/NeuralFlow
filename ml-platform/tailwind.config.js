/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      colors: {
        void:    'var(--bg)',
        surface: 'var(--surface)',
        panel:   'var(--panel)',
        border:  'var(--border)',
        accent:  'var(--accent)',
        neon:    'var(--neon)',
        ember:   'var(--ember)',
        muted:   'var(--muted)',
        subtle:  'var(--subtle)',
        text:    'var(--text)',
      },
      animation: {
        shimmer:     'shimmer 2.2s linear infinite',
        'fade-up':   'fadeUp 0.6s ease forwards',
        'fade-in':   'fadeIn 0.4s ease forwards',
        float:       'float 6s ease-in-out infinite',
        pulse2:      'pulse2 2s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        glow:        'glow 2s ease-in-out infinite alternate',
        'slide-in':  'slideIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
      },
      backgroundImage: {
        'grid-pattern': `linear-gradient(var(--grid-line) 1px, transparent 1px),
          linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)`,
      },
      backgroundSize: { grid: '40px 40px' },
    },
  },
  plugins: [],
}
