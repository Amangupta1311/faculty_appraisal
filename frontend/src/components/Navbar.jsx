import { Link, useNavigate, useLocation } from 'react-router-dom'
import Button from './ui/Button'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('email')
    localStorage.removeItem('name')
    localStorage.removeItem('role')
    localStorage.removeItem('empCode')
    localStorage.removeItem('department')
    navigate('/login')
  }

  // Hide navbar on login/register pages
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null
  }

  return (
    <nav className="h-14 bg-transparent border-b border-white/6 relative z-20">
      <div className="h-full max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-7">
          <Link to="/" className="text-xl font-semibold gradient-text tracking-tight transition-all duration-200">
            AppraisalAI ✦
          </Link>
          {token && role === 'faculty' && (
            <>
              <Link to="/faculty-dashboard" className="px-3 py-1.5 rounded-xl text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-white/5 transition-all duration-200">
                Dashboard
              </Link>
              <Link to="/faculty-form" className="px-3 py-1.5 rounded-xl text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-white/5 transition-all duration-200">
                My Form
              </Link>
            </>
          )}
          {token && role === 'admin' && (
            <>
              <Link to="/admin" className="px-3 py-1.5 rounded-xl text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-white/5 transition-all duration-200">
                Submissions
              </Link>
              <Link to="/admin/faculty" className="px-3 py-1.5 rounded-xl text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-white/5 transition-all duration-200">
                Faculty Accounts
              </Link>
            </>
          )}
        </div>

        {token && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--fg-muted)]">
              {localStorage.getItem('name') || localStorage.getItem('email')}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full border transition-all duration-200 ${
                role === 'admin'
                  ? 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10'
                  : 'text-indigo-300 border-indigo-500/40 bg-indigo-500/10'
              }`}>
              {role === 'admin' ? 'Admin' : 'Faculty'}
            </span>
            <Button variant="ghost" onClick={handleLogout} className="text-[var(--fg-muted)]">Logout</Button>
          </div>
        )}
      </div>
    </nav>
  )
}
