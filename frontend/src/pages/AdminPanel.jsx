import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiGet } from '../api'
import useAutoClear from '../hooks/useAutoClear'

export default function AdminPanel() {
  const [sortBy, setSortBy] = useState('date')
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState(null)
  const navigate = useNavigate()

  useAutoClear(error, setError, 3000)

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true)
      setError('')
      try {
        const sortParam = sortBy === 'empCode' ? 'emp_code' : sortBy
        const data = await apiGet(`/api/admin/all?sort=${sortParam}`)
        // API now returns grouped submissions: { ids, user, date, data }
        const mapped = data.submissions.map((item) => ({
          ids: item.ids,
          name: item.user.name,
          empCode: item.user.employee_code,
          department: item.user.department,
          dateSubmitted: item.date,
          data: item.data,
        }))

        setSubmissions(mapped)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchSubmissions()
  }, [sortBy])

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-7">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold text-zinc-100">Faculty Submissions</h1>
            <span className="px-2.5 py-1 rounded-full text-xs border border-cyan-500/40 bg-cyan-500/10 text-cyan-300">
              {submissions.length}
            </span>
          </div>
          <button
            onClick={() => navigate('/admin/faculty')}
            className="px-4 py-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/15 transition-all duration-200"
          >
            Manage Faculty Accounts
          </button>
        </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl mb-6">
              {error}
            </div>
          )}

          {/* Sorting Controls */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy('name')}
                  className={`px-4 py-2 rounded-full border transition-all duration-200 font-medium ${
                    sortBy === 'name'
                      ? 'bg-indigo-500/20 border-indigo-500/70 text-indigo-300'
                      : 'bg-transparent border-border-dark text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  Sort by Name
                </button>

                <button
                  onClick={() => setSortBy('empCode')}
                  className={`px-4 py-2 rounded-full border transition-all duration-200 font-medium ${
                    sortBy === 'empCode'
                      ? 'bg-indigo-500/20 border-indigo-500/70 text-indigo-300'
                      : 'bg-transparent border-border-dark text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  Sort by Emp Code
                </button>

                <button
                  onClick={() => setSortBy('date')}
                  className={`px-4 py-2 rounded-full border transition-all duration-200 font-medium ${
                    sortBy === 'date'
                      ? 'bg-indigo-500/20 border-indigo-500/70 text-indigo-300'
                      : 'bg-transparent border-border-dark text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  Sort by Date
                </button>
              </div>
            </div>

            <div className="ml-auto flex items-end">
              <span className="text-sm text-zinc-500">
                Total Submissions: {submissions.length}
              </span>
            </div>
          </div>

          {/* Table */}
          <div className="glass rounded-2xl overflow-x-auto border border-white/10">
            {loading ? (
              <div className="py-8 text-center text-zinc-400">Loading submissions...</div>
            ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-elevated text-zinc-400">
                  <th className="px-6 py-3 text-left font-medium uppercase text-xs tracking-widest">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left font-medium uppercase text-xs tracking-widest">
                    Employee Code
                  </th>
                  <th className="px-6 py-3 text-left font-medium uppercase text-xs tracking-widest">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left font-medium uppercase text-xs tracking-widest">
                    Date of Submission
                  </th>
                  <th className="px-6 py-3 text-center font-medium uppercase text-xs tracking-widest">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission, index) => (
                  <tr
                    key={submission.ids ? submission.ids.join('-') : index}
                    className={`border-b border-[#1f1f1f] transition-all duration-200 hover:bg-indigo-500/5 ${
                      index % 2 === 0 ? 'bg-transparent' : 'bg-transparent'
                    }`}
                  >
                    <td className="px-6 py-4 text-zinc-100 font-medium">
                      {submission.name}
                    </td>
                    <td className="px-6 py-4 text-cyan-300 font-mono text-sm">
                      {submission.empCode}
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {submission.department}
                    </td>
                    <td className="px-6 py-4 text-zinc-400 text-sm">
                      {new Date(submission.dateSubmitted).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => navigate(`/admin/submission/${encodeURIComponent(submission.empCode)}/${encodeURIComponent(submission.dateSubmitted)}`)}
                        className="px-3 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 text-sm font-medium transition-all duration-200 mr-2"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>

          {/* Modal for viewing submission */}
          {selectedSubmission && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-[#111827] border border-white/10 rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-2xl p-6 relative">
                <div className="flex justify-between items-start mb-6 sticky top-0 bg-[#111827] pt-2 pb-4 border-b border-white/10 z-10">
                  <div>
                    <h2 className="text-2xl font-semibold text-zinc-100">{selectedSubmission.name}</h2>
                    <p className="text-zinc-400 mt-1">
                      {selectedSubmission.department} • {selectedSubmission.empCode} • {new Date(selectedSubmission.dateSubmitted).toLocaleDateString()}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedSubmission(null)}
                    className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-zinc-300 transition-colors"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-6">
                  {selectedSubmission.data.map((submissionData, idx) => (
                    <div key={idx} className="bg-black/20 p-5 rounded-xl border border-white/5">
                      <h4 className="text-indigo-400 font-medium mb-3">Submission Record {selectedSubmission.data.length > 1 ? `#${idx + 1}` : ''}</h4>
                      <pre className="text-xs text-zinc-300 overflow-x-auto whitespace-pre-wrap font-mono">
                        {JSON.stringify(submissionData, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="mt-8 grid grid-cols-3 gap-6">
            <div className="glass rounded-2xl p-6">
              <h3 className="text-zinc-400 font-semibold text-sm mb-2">
                Total Submissions
              </h3>
              <p className="text-3xl font-semibold text-indigo-300">
                {submissions.length}
              </p>
            </div>

            <div className="glass rounded-2xl p-6">
              <h3 className="text-zinc-400 font-semibold text-sm mb-2">
                Departments Covered
              </h3>
              <p className="text-3xl font-semibold text-cyan-300">
                {new Set(submissions.map((s) => s.department)).size}
              </p>
            </div>

            <div className="glass rounded-2xl p-6">
              <h3 className="text-zinc-400 font-semibold text-sm mb-2">
                Average Submissions
              </h3>
              <p className="text-3xl font-semibold text-violet-300">
                {submissions.length > 0
                  ? (
                      submissions.length /
                      Math.max(new Set(submissions.map((s) => s.department)).size, 1)
                    ).toFixed(1)
                  : '0.0'}
              </p>
            </div>
          </div>
      </div>
    </div>
  )
}
