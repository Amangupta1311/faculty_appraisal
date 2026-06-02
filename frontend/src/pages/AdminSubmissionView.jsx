import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { apiGet } from '../api'

function renderList(title, items, renderItem) {
  const filtered = (items || []).filter((item) =>
    Object.values(item || {}).some((val) => val !== null && val !== undefined && String(val).trim() !== '')
  )
  if (filtered.length === 0) return null
  return (
    <div className="mb-4">
      <h4 className="text-sm text-zinc-400 uppercase tracking-[0.2em] mb-2">{title}</h4>
      <div className="space-y-2">
        {filtered.map((it, idx) => (
          <div key={idx} className="bg-[#0f1724] p-3 rounded-lg border border-white/5">
            {renderItem(it, idx)}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminSubmissionView() {
  const { empCode, date } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [group, setGroup] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await apiGet('/api/admin/all')
        // find grouped item matching empCode and date
        const found = data.submissions.find((s) => (s.user?.employee_code || s.user?.employee_code) === empCode && String(s.date) === String(date))
        if (!found) {
          setError('Submission not found')
          setGroup(null)
        } else {
          setGroup(found)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [empCode, date])

  if (loading) return <div className="p-8 text-zinc-400">Loading...</div>
  if (error) return <div className="p-8 text-red-300">{error}</div>
  if (!group) return <div className="p-8 text-zinc-400">No data</div>

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-6 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-100">Submission Details</h1>
            <p className="text-zinc-400">{group.user.name} • {group.user.employee_code} • {new Date(group.date).toLocaleDateString()}</p>
          </div>
          <div>
            <button onClick={() => navigate(-1)} className="px-3 py-2 rounded-xl border border-white/10 text-zinc-200">Back</button>
          </div>
        </div>

        {group.data.map((submissionData, idx) => {
          const personal = submissionData.personal_info || {}
          return (
            <div key={idx} className="glass rounded-2xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-zinc-100 mb-3">Record {group.data.length > 1 ? `#${idx + 1}` : 'Latest'}</h3>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="text-sm text-zinc-400 uppercase tracking-[0.2em] mb-2">Personal</h4>
                    {personal.name && <p className="text-zinc-300">Name: {personal.name}</p>}
                    {personal.department && <p className="text-zinc-300">Department: {personal.department}</p>}
                    {personal.designation && <p className="text-zinc-300">Designation: {personal.designation}</p>}
                </div>
                <div>
                  <h4 className="text-sm text-zinc-400 uppercase tracking-[0.2em] mb-2">Teaching Load</h4>
                    {personal.teaching_load?.courses && <p className="text-zinc-300">Courses: {personal.teaching_load.courses}</p>}
                    {personal.teaching_load?.hoursPerWeek && <p className="text-zinc-300">Hours / week: {personal.teaching_load.hoursPerWeek}</p>}
                    {personal.teaching_load?.labs && <p className="text-zinc-300">Labs: {personal.teaching_load.labs}</p>}
                </div>
              </div>

              {renderList('Publications', submissionData.publications, (p) => (
                <div>
                  <div className="font-medium text-zinc-200">{p.title || 'Untitled'}</div>
                  <div className="text-xs text-zinc-400">{p.journal || ''} {p.year ? `• ${p.year}` : ''}</div>
                </div>
              ))}

              {renderList('Events & Seminars', submissionData.events, (e) => (
                <div>
                  <div className="font-medium text-zinc-200">{e.eventName || 'Event'}</div>
                  <div className="text-xs text-zinc-400">{e.date || ''} {e.role ? `• ${e.role}` : ''}</div>
                </div>
              ))}

              {renderList('Projects', submissionData.projects, (pr) => (
                <div>
                  <div className="font-medium text-zinc-200">{pr.title || 'Project'}</div>
                  <div className="text-xs text-zinc-400">{pr.fundingAgency || ''} {pr.duration ? `• ${pr.duration}` : ''}</div>
                </div>
              ))}

              {renderList('Lectures', submissionData.lectures, (l) => (
                <div>
                  <div className="font-medium text-zinc-200">{l.subject || 'Subject'}</div>
                  <div className="text-xs text-zinc-400">Hours/week: {l.hoursPerWeek || 'N/A'}</div>
                </div>
              ))}

              {renderList('Awards', personal.awards, (a) => (
                <div>
                  <div className="font-medium text-zinc-200">{a.title || 'Award'}</div>
                  <div className="text-xs text-zinc-400">{a.year || ''} {a.description ? `• ${a.description}` : ''}</div>
                </div>
              ))}

              {renderList('Mentorship', personal.mentorship, (m) => (
                <div>
                  <div className="font-medium text-zinc-200">{m.menteeName || 'Mentee'}</div>
                  <div className="text-xs text-zinc-400">{m.program || ''} {m.year ? `• ${m.year}` : ''}</div>
                </div>
              ))}

              {renderList('Consultancy', personal.consultancy, (c) => (
                <div>
                  <div className="font-medium text-zinc-200">{c.project || 'Consultancy'}</div>
                  <div className="text-xs text-zinc-400">{c.agency || ''} {c.role ? `• ${c.role}` : ''}</div>
                </div>
              ))}

              {renderList('Community Service', personal.community, (com) => (
                <div>
                  <div className="font-medium text-zinc-200">{com.activity || 'Activity'}</div>
                  <div className="text-xs text-zinc-400">{com.date || ''} {com.role ? `• ${com.role}` : ''}</div>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
