import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiDelete } from '../api'
import useAutoClear from '../hooks/useAutoClear'

export default function FacultyDashboard() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useAutoClear(error, setError, 3000)

  const loadSubmissions = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiGet('/api/appraisal/mine')
      setSubmissions(data.submissions || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSubmissions()

    const onUpdate = () => {
      loadSubmissions()
    }

    window.addEventListener('appraisals:updated', onUpdate)
    return () => window.removeEventListener('appraisals:updated', onUpdate)
  }, [])

  const latestSubmission = useMemo(() => submissions[0] || null, [submissions])

  const stats = useMemo(() => {
    if (!latestSubmission) {
      return {
        publications: 0,
        events: 0,
        projects: 0,
        lectures: 0,
        awards: 0,
        mentorship: 0,
        consultancy: 0,
        community: 0,
      }
    }

    const personal = latestSubmission.personal_info || {}
    const filterEmpty = (arr) => (arr || []).filter(item => Object.values(item).some(val => val && String(val).trim() !== ''))

    return {
      publications: filterEmpty(latestSubmission.publications).length,
      events: filterEmpty(latestSubmission.events).length,
      projects: filterEmpty(latestSubmission.projects).length,
      lectures: filterEmpty(latestSubmission.lectures).length,
      awards: filterEmpty(personal.awards).length,
      mentorship: filterEmpty(personal.mentorship).length,
      consultancy: filterEmpty(personal.consultancy).length,
      community: filterEmpty(personal.community).length,
    }
  }, [latestSubmission])

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-zinc-100">Faculty Dashboard</h1>
            <p className="text-zinc-400 mt-2 max-w-2xl">
              Track your appraisal submissions, review the latest entry, and manage teaching and professional activity details.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
            <p className="text-zinc-400 text-sm">Total submissions</p>
            <p className="text-3xl font-semibold text-indigo-300">{submissions.length}</p>
          </div>
        </div>

        {loading ? (
          <div className="glass rounded-2xl p-12 text-center text-zinc-400">Loading your dashboard...</div>
        ) : error ? (
          <div className="glass rounded-2xl p-8 bg-red-500/10 border border-red-500/30 text-red-300">
            {error}
          </div>
        ) : !latestSubmission ? (
          <div className="glass rounded-2xl p-10 text-zinc-300">
            <h2 className="text-2xl font-semibold mb-3">No submissions yet</h2>
            <p className="text-zinc-400 mb-4">
              Start by filling out your appraisal form. Your latest activities, publications, and teaching summary will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              <div className="glass rounded-2xl p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500 mb-3">Latest Submission</h2>
                <p className="text-2xl font-semibold text-indigo-300">
                  {new Date(latestSubmission.submitted_at).toLocaleDateString()}
                </p>
                <p className="text-zinc-400 mt-3">Review the most recent appraisal you submitted.</p>
              </div>

              <div className="glass rounded-2xl p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500 mb-3">Academic Activity</h2>
                <p className="text-2xl font-semibold text-cyan-300">{stats.publications}</p>
                <p className="text-zinc-400 mt-2">Publications submitted</p>
              </div>

              <div className="glass rounded-2xl p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500 mb-3">Teaching Summary</h2>
                <p className="text-2xl font-semibold text-violet-300">{stats.lectures}</p>
                <p className="text-zinc-400 mt-2">Lecture entries recorded</p>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-4 mb-8">
              <div className="glass rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Events & Seminars</p>
                <p className="text-3xl font-semibold text-indigo-300">{stats.events}</p>
              </div>
              <div className="glass rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Projects</p>
                <p className="text-3xl font-semibold text-cyan-300">{stats.projects}</p>
              </div>
              <div className="glass rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Awards</p>
                <p className="text-3xl font-semibold text-violet-300">{stats.awards}</p>
              </div>
              <div className="glass rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Mentorships</p>
                <p className="text-3xl font-semibold text-emerald-300">{stats.mentorship}</p>
              </div>
            </div>

            <div className="glass rounded-2xl p-8 mb-8">
              <h2 className="text-xl font-semibold text-zinc-100 mb-4">Latest Appraisal Summary</h2>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-2">Teaching Load</p>
                    <p className="text-zinc-300">Courses: {latestSubmission.personal_info?.teaching_load?.courses || 'N/A'}</p>
                    <p className="text-zinc-400">Hours / week: {latestSubmission.personal_info?.teaching_load?.hoursPerWeek || 'N/A'}</p>
                    <p className="text-zinc-400">Labs: {latestSubmission.personal_info?.teaching_load?.labs || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-2">Consultancy</p>
                    <p className="text-zinc-300">Entries: {stats.consultancy}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-2">Community Activities</p>
                    <p className="text-zinc-300">Entries: {stats.community}</p>
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-2">Mentorship</p>
                    <p className="text-zinc-300">Entries: {stats.mentorship}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-8">
              <h2 className="text-xl font-semibold text-zinc-100 mb-4">Latest Submission Details</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-[#111827] p-5">
                  <h3 className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-3">Department</h3>
                  <p className="text-zinc-300">{latestSubmission.personal_info?.department || 'N/A'}</p>
                </div>
                <div className="rounded-2xl bg-[#111827] p-5">
                  <h3 className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-3">Designation</h3>
                  <p className="text-zinc-300">{latestSubmission.personal_info?.designation || 'N/A'}</p>
                </div>
                <div className="rounded-2xl bg-[#111827] p-5">
                  <h3 className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-3">Publication Count</h3>
                  <p className="text-zinc-300">{stats.publications}</p>
                </div>
                <div className="rounded-2xl bg-[#111827] p-5">
                  <h3 className="text-sm uppercase tracking-[0.2em] text-zinc-500 mb-3">Event Count</h3>
                  <p className="text-zinc-300">{stats.events}</p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-semibold text-zinc-100 mb-3">Your Submissions</h2>
              <div className="space-y-3">
                {submissions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between bg-[#0b1220] p-3 rounded-xl border border-white/5">
                    <div>
                      <div className="text-zinc-200 font-medium">{new Date(s.submitted_at).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={async () => {
                          if (!confirm('Delete this submission? This cannot be undone.')) return
                          try {
                            await apiDelete(`/api/appraisal/${s.id}`)
                            await loadSubmissions()
                            // notify other components
                            try { window.dispatchEvent(new Event('appraisals:updated')) } catch {}
                          } catch (err) {
                            alert(err.message)
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-600/80 text-white text-sm hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
