import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, ArrowRight, Cpu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/api'
import { Spinner } from '../components/common/Shimmer'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return }
    setLoading(true)
    try {
      const res = await authService.login(form.email, form.password)
      login(res.data.user, res.data.access_token)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="fixed inset-0 bg-grid-pattern bg-grid" />
      <div className="orb w-[500px] h-[500px] top-[-100px] right-[-100px]"
        style={{ background: 'radial-gradient(circle, rgba(108,142,255,0.1) 0%, transparent 70%)' }} />
      <div className="orb w-[400px] h-[400px] bottom-[-100px] left-[-100px]"
        style={{ background: 'radial-gradient(circle, rgba(0,229,195,0.07) 0%, transparent 70%)' }} />

      <div className="relative w-full max-w-md animate-fade-up" style={{ animationFillMode: 'both' }}>
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6c8eff, #00e5c3)' }}>
            <Cpu size={18} className="text-white" />
          </div>
          <span className="font-display font-700 text-2xl text-white">
            Neural<span style={{ color: '#6c8eff' }}>Flow</span>
          </span>
        </div>

        <div className="panel-card neon-border p-8">
          <div className="h-[1px] mb-8 relative overflow-hidden rounded">
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(90deg, transparent, #6c8eff, #00e5c3, transparent)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 2.5s linear infinite'
            }} />
          </div>

          <h1 className="font-display font-700 text-2xl text-text mb-1">Welcome back</h1>
          <p className="text-subtle text-sm mb-7">Sign in to your NeuralFlow account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-subtle text-xs font-500 block mb-1.5 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com" className="input-field pl-10" />
              </div>
            </div>

            <div>
              <label className="text-subtle text-xs font-500 block mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input type={show ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••" className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-subtle transition-colors">
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-accent w-full py-3 rounded-xl flex items-center justify-center gap-2 font-500 font-display text-[15px] mt-2">
              {loading ? <Spinner size={18} /> : <>Sign In <ArrowRight size={15} /></>}
            </button>
          </form>

          <p className="text-center text-subtle text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-accent hover:text-accent/80 transition-colors">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
