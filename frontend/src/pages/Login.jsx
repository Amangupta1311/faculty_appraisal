import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiPost } from '../api'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import useAutoClear from '../hooks/useAutoClear'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('faculty')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useAutoClear(error, setError, 3000)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    try {
      const data = await apiPost('/api/login', {
        email,
        password,
      })

      if (data.user.role !== role) {
        setError('Selected role does not match your account role')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('email', data.user.email)
      localStorage.setItem('role', data.user.role)
      localStorage.setItem('name', data.user.name)
      localStorage.setItem('empCode', data.user.employee_code)
      localStorage.setItem('department', data.user.department)

      navigate(data.user.role === 'admin' ? '/admin' : '/faculty-form')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-6 py-10">
      <Card className="w-full max-w-md z-10">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-semibold gradient-text tracking-tight">AppraisalAI ✨</h1>
            <p className="text-[var(--fg-muted)] mt-2">Faculty Self-Appraisal System</p>
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-foreground-muted mb-2">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-dark" placeholder="your.email@university.edu" />
          </div>

          <div>
            <label className="block text-sm text-foreground-muted mb-2">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-dark" placeholder="••••••••" />
          </div>

          <div>
            <label className="block text-sm text-foreground-muted mb-2">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="input-dark">
              <option value="faculty">Faculty</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <Button type="submit" disabled={loading} className="w-full" variant="primary">
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[var(--fg-muted)]">Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-all duration-200 font-medium">Register here</Link>
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-xs text-[var(--fg-muted)] text-center mb-3">Default Admin Credentials</p>
          <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-sm text-[var(--fg-muted)]">
            <p><span className="text-cyan-300">Admin:</span> admin@college.edu / Admin@123</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
