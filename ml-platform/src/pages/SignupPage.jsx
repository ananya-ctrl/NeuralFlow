import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Cpu, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/api'
import { Spinner } from '../components/common/Shimmer'
import toast from 'react-hot-toast'

const rules = [
  { test: v => v.length >= 6, label: 'At least 6 characters' },
  { test: v => /[A-Z]/.test(v), label: 'One uppercase letter' },
  { test: v => /[0-9]/.test(v), label: 'One number' },
]

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const set = k => e => setForm({ ...form, [k]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all fields'); return }
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      const res = await authService.register(form.name, form.email, form.password)
      login(res.data.user, res.data.access_token)
      toast.success('Account created! Welcome to NeuralFlow!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="fixed inset-0 bg-grid-pattern bg-grid" />
      <div className="orb w-[600px] h-[600px] top-[-150px] left-[-150px]"
        style={{ background: 'radial-gradient(circle, rgba(0,229,195,0.09) 0%, transparent 70%)' }} />
      <div className="orb w-[400px] h-[400px] bottom-[-100px] right-[-100px]"
        style={{ background: 'radial-gradient(circle, rgba(108,142,255,0.09) 0%, transparent 70%)' }} />

      <section className="auth-story">
        <div className="relative z-10"><span className="badge-accent">Start building</span></div>
        <div className="relative z-10 max-w-2xl">
          <p className="mb-5 font-mono text-xs uppercase tracking-[.22em] text-accent">Your ML lab, simplified</p>
          <h2 className="text-text text-[clamp(3rem,6vw,5.6rem)] font-bold leading-[.94] tracking-[-.055em]">Train. Compare.<br/><span style={{ background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Understand.</span></h2>
          <p className="text-subtle mt-7 max-w-xl text-lg leading-relaxed">Create your workspace and turn datasets into trained models, visualizations, and explanations without wrestling with setup.</p>
        </div>
        <p className="relative z-10 text-sm text-muted">A guided workflow from upload to evaluation.</p>
      </section>

      <div className="auth-form-wrap py-28">
      <div className="relative w-full max-w-md animate-fade-up" style={{ animationFillMode: 'both' }}>
        <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6c8eff, #00e5c3)' }}>
            <Cpu size={18} className="text-white" />
          </div>
          <span className="font-display font-700 text-text text-2xl">
            Neural<span style={{ color: '#6c8eff' }}>Flow</span>
          </span>
        </div>

        <div className="panel-card neon-border p-7 sm:p-9">
          <div className="h-[1px] mb-8 relative overflow-hidden rounded">
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(90deg, transparent, #00e5c3, #6c8eff, transparent)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 2.5s linear infinite'
            }} />
          </div>

          <h1 className="font-display font-700 text-2xl text-text mb-1">Create account</h1>
          <p className="text-subtle text-sm mb-7">Join NeuralFlow and start training models</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: 'name', label: 'Full Name', type: 'text', icon: User, placeholder: 'Your name' },
              { key: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'you@example.com' },
            ].map(({ key, label, type, icon: Icon, placeholder }) => (
              <div key={key}>
                <label className="text-subtle text-xs font-500 block mb-1.5 uppercase tracking-wider">{label}</label>
                <div className="relative">
                  <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input type={type} value={form[key]} onChange={set(key)}
                    placeholder={placeholder} className="input-field pl-10" />
                </div>
              </div>
            ))}

            <div>
              <label className="text-subtle text-xs font-500 block mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input type={show ? 'text' : 'password'} value={form.password} onChange={set('password')}
                  placeholder="Create a password" className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-subtle transition-colors">
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 space-y-1">
                  {rules.map(({ test, label }, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                        test(form.password) ? 'bg-neon/20 border border-neon/40' : 'bg-surface border border-border'
                      }`}>
                        {test(form.password) && <Check size={8} className="text-neon" />}
                      </div>
                      <span className={`text-xs transition-colors duration-300 ${test(form.password) ? 'text-neon' : 'text-muted'}`}>
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-subtle text-xs font-500 block mb-1.5 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input type="password" value={form.confirm} onChange={set('confirm')}
                  placeholder="Repeat your password"
                  className={`input-field pl-10 ${form.confirm && form.confirm !== form.password ? 'border-red-500/50' : ''}`} />
              </div>
              {form.confirm && form.confirm !== form.password && (
                <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="btn-accent w-full py-3 rounded-xl flex items-center justify-center gap-2 font-500 font-display text-[15px] mt-2">
              {loading ? <Spinner size={18} /> : <>Create Account <ArrowRight size={15} /></>}
            </button>
          </form>

          <p className="text-center text-subtle text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:text-accent/80 transition-colors">Sign in</Link>
          </p>
        </div>
      </div></div>
    </div>
  )
}
