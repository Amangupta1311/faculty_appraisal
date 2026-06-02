import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '../api'
import useAutoClear from '../hooks/useAutoClear'

const emptyForm = {
  name: '',
  employee_code: '',
  department: '',
  designation: '',
  email: '',
  password: '',
  is_active: true,
}

function hasContent(value) {
  return value !== null && value !== undefined && String(value).trim() !== ''
}

function filterEntries(entries) {
  return (entries || []).filter((entry) => Object.values(entry || {}).some(hasContent))
}

function renderList(title, items, renderItem) {
  const filtered = filterEntries(items)
  if (filtered.length === 0) return null

  return (
    <div className="mb-5">
      <h4 className="text-xs uppercase tracking-[0.25em] text-zinc-500 mb-3">{title}</h4>
      <div className="space-y-2">
        {filtered.map((item, index) => (
          <div key={index} className="rounded-xl bg-black/20 border border-white/5 p-3">
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminFacultyDashboard() {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [filters, setFilters] = useState({ employee_id: '', department: '', designation: '' })
  const [form, setForm] = useState(emptyForm)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')

  useAutoClear(message, setMessage, 3000)
  useAutoClear(error, setError, 3000)
  useAutoClear(profileError, setProfileError, 3000)

  const loadUsers = async (activeFilters = filters) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (activeFilters.employee_id) params.set('employee_id', activeFilters.employee_id)
      if (activeFilters.department) params.set('department', activeFilters.department)
      if (activeFilters.designation) params.set('designation', activeFilters.designation)

      const suffix = params.toString() ? `?${params.toString()}` : ''
      const data = await apiGet(`/api/admin/faculty${suffix}`)
      setUsers(data.users || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const startCreate = () => {
    resetForm()
    setMessage('')
    setError('')
  }

  const startEdit = (user) => {
    setEditingId(user.id)
    setMessage('')
    setError('')
    setForm({
      name: user.name || '',
      employee_code: user.employee_code || '',
      department: user.department || '',
      designation: user.designation || '',
      email: user.email || '',
      password: '',
      is_active: Boolean(user.is_active),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (!form.name.trim() || !form.employee_code.trim() || !form.department.trim() || !form.email.trim()) {
        throw new Error('Name, employee ID, department and email are required')
      }

      const payload = {
        name: form.name.trim(),
        employee_code: form.employee_code.trim(),
        department: form.department.trim(),
        designation: form.designation.trim(),
        email: form.email.trim(),
        is_active: form.is_active,
      }

      if (form.password.trim()) {
        payload.password = form.password
      } else if (!editingId) {
        throw new Error('Password is required when creating a new faculty account')
      }

      if (editingId) {
        await apiPut(`/api/admin/faculty/${editingId}`, payload)
        setMessage('Faculty account updated successfully.')
      } else {
        await apiPost('/api/admin/faculty', payload)
        setMessage('Faculty account created successfully.')
      }

      resetForm()
      await loadUsers()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete faculty account for ${user.name}? This cannot be undone.`)) {
      return
    }

    setError('')
    setMessage('')

    try {
      await apiDelete(`/api/admin/faculty/${user.id}`)
      setMessage('Faculty account deleted.')
      if (profile?.user?.id === user.id) {
        setProfile(null)
      }
      if (editingId === user.id) {
        resetForm()
      }
      await loadUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleToggleStatus = async (user) => {
    setError('')
    setMessage('')

    try {
      await apiPatch(`/api/admin/faculty/${user.id}/status`, { is_active: !user.is_active })
      setMessage(`${user.name} is now ${user.is_active ? 'inactive' : 'active'}.`)
      await loadUsers()
      if (profile?.user?.id === user.id) {
        await openProfile(user.id)
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const openProfile = async (userId) => {
    setProfileLoading(true)
    setProfileError('')
    setProfile(null)

    try {
      const data = await apiGet(`/api/admin/faculty/${userId}/profile`)
      setProfile(data)
    } catch (err) {
      setProfileError(err.message)
    } finally {
      setProfileLoading(false)
    }
  }

  const handleSearch = async (event) => {
    event.preventDefault()
    await loadUsers(filters)
  }

  const clearSearch = async () => {
    const next = { employee_id: '', department: '', designation: '' }
    setFilters(next)
    await loadUsers(next)
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-400/70 mb-2">Admin Dashboard</p>
            <h1 className="text-3xl font-semibold text-zinc-100">Faculty Account Management</h1>
            <p className="text-zinc-400 mt-2 max-w-2xl">
              Add, edit, remove, search, and activate faculty accounts from one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/admin')}
              className="px-4 py-2 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 transition-all duration-200"
            >
              View Submissions
            </button>
            <button
              onClick={startCreate}
              className="px-4 py-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/15 transition-all duration-200"
            >
              Add Faculty
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-emerald-300">
            {message}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="glass rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl font-semibold text-zinc-100">Search Faculty</h2>
                <p className="text-sm text-zinc-500 mt-1">Filter by employee ID, department, or designation.</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Total Faculty</p>
                <p className="text-2xl font-semibold text-cyan-300">{users.length}</p>
              </div>
            </div>

            <form onSubmit={handleSearch} className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Employee ID</label>
                <input
                  value={filters.employee_id}
                  onChange={(event) => setFilters({ ...filters, employee_id: event.target.value })}
                  className="input-dark"
                  placeholder="EMP001"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Department</label>
                <input
                  value={filters.department}
                  onChange={(event) => setFilters({ ...filters, department: event.target.value })}
                  className="input-dark"
                  placeholder="Computer Science"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Designation</label>
                <input
                  value={filters.designation}
                  onChange={(event) => setFilters({ ...filters, designation: event.target.value })}
                  className="input-dark"
                  placeholder="Associate Professor"
                />
              </div>
              <div className="md:col-span-3 flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-500 text-white hover:bg-indigo-400 transition-all duration-200"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={clearSearch}
                  className="px-4 py-2 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 transition-all duration-200"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>

          <div className="glass rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {editingId ? 'Edit Faculty Account' : 'Add Faculty Account'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Name</label>
                  <input
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className="input-dark"
                    placeholder="Dr. Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Employee ID</label>
                  <input
                    value={form.employee_code}
                    onChange={(event) => setForm({ ...form, employee_code: event.target.value })}
                    className="input-dark"
                    placeholder="EMP101"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Department</label>
                  <input
                    value={form.department}
                    onChange={(event) => setForm({ ...form, department: event.target.value })}
                    className="input-dark"
                    placeholder="Computer Science"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Designation</label>
                  <input
                    value={form.designation}
                    onChange={(event) => setForm({ ...form, designation: event.target.value })}
                    className="input-dark"
                    placeholder="Associate Professor"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="input-dark"
                    placeholder="faculty@college.edu"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Password {editingId ? '(leave blank to keep current)' : ''}
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    className="input-dark"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 text-zinc-300 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                  className="h-4 w-4 rounded border-white/20 bg-transparent"
                />
                Active account
              </label>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 disabled:opacity-60 transition-all duration-200"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Faculty' : 'Create Faculty'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 transition-all duration-200"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="glass rounded-2xl overflow-hidden border border-white/10">
          {loading ? (
            <div className="py-10 text-center text-zinc-400">Loading faculty accounts...</div>
          ) : users.length === 0 ? (
            <div className="py-10 text-center text-zinc-400">No faculty accounts match your search.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-elevated text-zinc-400">
                    <th className="px-6 py-3 text-left text-xs uppercase tracking-widest font-medium">Name</th>
                    <th className="px-6 py-3 text-left text-xs uppercase tracking-widest font-medium">Employee ID</th>
                    <th className="px-6 py-3 text-left text-xs uppercase tracking-widest font-medium">Department</th>
                    <th className="px-6 py-3 text-left text-xs uppercase tracking-widest font-medium">Designation</th>
                    <th className="px-6 py-3 text-left text-xs uppercase tracking-widest font-medium">Status</th>
                    <th className="px-6 py-3 text-center text-xs uppercase tracking-widest font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 text-zinc-100 font-medium">
                        <div>
                          <div>{user.name}</div>
                          <div className="text-xs text-zinc-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-cyan-300 font-mono text-sm">{user.employee_code}</td>
                      <td className="px-6 py-4 text-zinc-300">{user.department || 'N/A'}</td>
                      <td className="px-6 py-4 text-zinc-300">{user.designation || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${
                            user.is_active
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                              : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                          }`}
                        >
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap justify-center gap-2">
                          <button
                            onClick={() => openProfile(user.id)}
                            className="px-3 py-1.5 rounded-xl border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 text-sm transition-all duration-200"
                          >
                            View Profile
                          </button>
                          <button
                            onClick={() => startEdit(user)}
                            className="px-3 py-1.5 rounded-xl border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 text-sm transition-all duration-200"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleStatus(user)}
                            className="px-3 py-1.5 rounded-xl border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-sm transition-all duration-200"
                          >
                            {user.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDelete(user)}
                            className="px-3 py-1.5 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-sm transition-all duration-200"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {profileLoading && (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-zinc-300">Loading faculty profile...</div>
        )}

        {profileError && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">{profileError}</div>
        )}

        {profile && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="mx-auto mt-8 max-w-6xl rounded-3xl border border-white/10 bg-[#0f1724] shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-cyan-400/70 mb-2">Faculty Profile</p>
                  <h2 className="text-2xl font-semibold text-zinc-100">{profile.user.name}</h2>
                  <p className="text-zinc-400 mt-1">
                    {profile.user.employee_code} • {profile.user.department || 'N/A'} • {profile.user.designation || 'N/A'}
                  </p>
                </div>
                <button
                  onClick={() => setProfile(null)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-zinc-300 hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <div className="grid gap-6 p-6 lg:grid-cols-[0.85fr_1.15fr]">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <h3 className="text-sm uppercase tracking-[0.25em] text-zinc-500 mb-4">Account Info</h3>
                    <div className="space-y-3 text-sm text-zinc-300">
                      <p>Name: {profile.user.name}</p>
                      <p>Email: {profile.user.email}</p>
                      <p>Employee ID: {profile.user.employee_code}</p>
                      <p>Department: {profile.user.department || 'N/A'}</p>
                      <p>Designation: {profile.user.designation || 'N/A'}</p>
                      <p>Status: {profile.user.is_active ? 'Active' : 'Inactive'}</p>
                      <p>Submissions: {profile.user.submission_count}</p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <p className="text-xs uppercase tracking-[0.25em] text-zinc-500 mb-2">Submissions</p>
                      <p className="text-3xl font-semibold text-cyan-300">{profile.user.submission_count}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <p className="text-xs uppercase tracking-[0.25em] text-zinc-500 mb-2">Latest</p>
                      <p className="text-sm text-zinc-300">
                        {profile.user.latest_submission
                          ? new Date(profile.user.latest_submission.submitted_at).toLocaleString()
                          : 'No submissions yet'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 max-h-[70vh] overflow-y-auto">
                  <h3 className="text-sm uppercase tracking-[0.25em] text-zinc-500 mb-4">Submission History</h3>

                  {profile.appraisals.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-zinc-400">
                      No appraisal submissions found for this faculty account.
                    </div>
                  ) : (
                    profile.appraisals.map((appraisal) => {
                      const personal = appraisal.personal_info || {}
                      return (
                        <div key={appraisal.id} className="mb-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                          <div className="mb-4 flex items-start justify-between gap-4">
                            <div>
                              <h4 className="text-zinc-100 font-medium">Submission #{appraisal.id}</h4>
                              <p className="text-sm text-zinc-400">{new Date(appraisal.submitted_at).toLocaleString()}</p>
                            </div>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2 mb-4 text-sm text-zinc-300">
                            <div>
                              <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs mb-2">Personal</p>
                              {personal.name && <p>Name: {personal.name}</p>}
                              {personal.department && <p>Department: {personal.department}</p>}
                              {personal.designation && <p>Designation: {personal.designation}</p>}
                            </div>
                            <div>
                              <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs mb-2">Teaching Load</p>
                              {personal.teaching_load?.courses && <p>Courses: {personal.teaching_load.courses}</p>}
                              {personal.teaching_load?.hoursPerWeek && <p>Hours / week: {personal.teaching_load.hoursPerWeek}</p>}
                              {personal.teaching_load?.labs && <p>Labs: {personal.teaching_load.labs}</p>}
                            </div>
                          </div>

                          {renderList('Publications', appraisal.publications, (publication) => (
                            <div>
                              <div className="font-medium text-zinc-200">{publication.title || 'Untitled'}</div>
                              <div className="text-xs text-zinc-400">
                                {publication.journal || ''} {publication.year ? `• ${publication.year}` : ''}
                              </div>
                            </div>
                          ))}

                          {renderList('Events & Seminars', appraisal.events, (event) => (
                            <div>
                              <div className="font-medium text-zinc-200">{event.eventName || 'Event'}</div>
                              <div className="text-xs text-zinc-400">
                                {event.date || ''} {event.role ? `• ${event.role}` : ''}
                              </div>
                            </div>
                          ))}

                          {renderList('Projects', appraisal.projects, (project) => (
                            <div>
                              <div className="font-medium text-zinc-200">{project.title || 'Project'}</div>
                              <div className="text-xs text-zinc-400">
                                {project.fundingAgency || ''} {project.duration ? `• ${project.duration}` : ''}
                              </div>
                            </div>
                          ))}

                          {renderList('Lectures', appraisal.lectures, (lecture) => (
                            <div>
                              <div className="font-medium text-zinc-200">{lecture.subject || 'Subject'}</div>
                              <div className="text-xs text-zinc-400">Hours/week: {lecture.hoursPerWeek || 'N/A'}</div>
                            </div>
                          ))}

                          {renderList('Awards', personal.awards, (award) => (
                            <div>
                              <div className="font-medium text-zinc-200">{award.title || 'Award'}</div>
                              <div className="text-xs text-zinc-400">
                                {award.year || ''} {award.description ? `• ${award.description}` : ''}
                              </div>
                            </div>
                          ))}

                          {renderList('Mentorship', personal.mentorship, (mentorship) => (
                            <div>
                              <div className="font-medium text-zinc-200">{mentorship.menteeName || 'Mentee'}</div>
                              <div className="text-xs text-zinc-400">
                                {mentorship.program || ''} {mentorship.year ? `• ${mentorship.year}` : ''}
                              </div>
                            </div>
                          ))}

                          {renderList('Consultancy', personal.consultancy, (consultancy) => (
                            <div>
                              <div className="font-medium text-zinc-200">{consultancy.project || 'Consultancy'}</div>
                              <div className="text-xs text-zinc-400">
                                {consultancy.agency || ''} {consultancy.role ? `• ${consultancy.role}` : ''}
                              </div>
                            </div>
                          ))}

                          {renderList('Community Service', personal.community, (activity) => (
                            <div>
                              <div className="font-medium text-zinc-200">{activity.activity || 'Activity'}</div>
                              <div className="text-xs text-zinc-400">
                                {activity.date || ''} {activity.role ? `• ${activity.role}` : ''}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}