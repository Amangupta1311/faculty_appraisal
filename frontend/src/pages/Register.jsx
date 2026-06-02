import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiPost } from '../api'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import useAutoClear from '../hooks/useAutoClear'

export default function Register() {
  const [formData, setFormData] = useState({ name: '', empCode: '', department: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useAutoClear(error, setError, 3000)
  useAutoClear(success, setSuccess, 3000)

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess(false)
    if (!formData.name || !formData.empCode || !formData.department || !formData.email || !formData.password) { setError('Please fill in all fields'); return }
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return }
    if (formData.password.length < 6) { setError('Password must be at least 6 characters'); return }

    setLoading(true)
    try {
      await apiPost('/api/register', { name: formData.name, employee_code: formData.empCode, department: formData.department, designation: 'Assistant Professor', email: formData.email, password: formData.password, role: 'faculty' })
      setSuccess(true)
      setFormData({ name: '', empCode: '', department: '', email: '', password: '', confirmPassword: '' })
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-6 py-10">
      <Card className="w-full max-w-2xl z-10">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-semibold gradient-text tracking-tight">AppraisalAI ✨</h1>
          <p className="text-[var(--fg-muted)] mt-2">Create your faculty account</p>
        </div>

        {error && <div className="mb-5 px-4 py-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm">{error}</div>}
        {success && <div className="mb-5 px-4 py-3 rounded-xl border border-green-500/30 bg-green-500/10 text-green-300 text-sm">Registration successful! Redirecting to login...</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-foreground-muted mb-2">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-dark" placeholder="Dr. John Doe" />
            </div>
            <div>
              <label className="block text-sm text-foreground-muted mb-2">Employee Code</label>
              <input type="text" name="empCode" value={formData.empCode} onChange={handleChange} className="input-dark" placeholder="EMP001" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-foreground-muted mb-2">Department</label>
            <select name="department" value={formData.department} onChange={handleChange} className="input-dark">
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Engineering">Engineering</option>
              <option value="Science">Science</option>
              <option value="Arts">Arts</option>
              <option value="Commerce">Commerce</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-foreground-muted mb-2">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-dark" placeholder="your.email@university.edu" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-foreground-muted mb-2">Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-dark" placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-sm text-foreground-muted mb-2">Confirm Password</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="input-dark" placeholder="••••••••" />
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full" variant="primary">{loading ? 'Registering...' : 'Register'}</Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[var(--fg-muted)]">Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-all duration-200 font-medium">Login here</Link>
          </p>
        </div>
      </Card>
    </div>
  )
}
