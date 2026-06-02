import { useEffect, useState } from 'react'
import { apiGet, apiPost } from '../api'
import useAutoClear from '../hooks/useAutoClear'

export default function FacultyForm() {
  const [activeSection, setActiveSection] = useState('personal')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submissionCount, setSubmissionCount] = useState(0)
  const [formData, setFormData] = useState({
    personal: {
      name: localStorage.getItem('name') || '',
      empCode: localStorage.getItem('empCode') || '',
      department: localStorage.getItem('department') || '',
      designation: 'Assistant Professor',
    },
    publications: [
      { title: '', journal: '', year: '' },
    ],
    events: [
      { eventName: '', date: '', role: '' },
    ],
    projects: [
      { title: '', fundingAgency: '', duration: '' },
    ],
    lectures: [
      { subject: '', hoursPerWeek: '' },
    ],
    teachingLoad: {
      courses: '',
      hoursPerWeek: '',
      labs: '',
      tutorials: '',
    },
    awards: [
      { title: '', year: '', description: '' },
    ],
    mentorship: [
      { menteeName: '', program: '', year: '' },
    ],
    consultancy: [
      { project: '', agency: '', role: '' },
    ],
    community: [
      { activity: '', date: '', role: '' },
    ],
  })

  useAutoClear(message, setMessage, 3000)
  useAutoClear(error, setError, 3000)

  useEffect(() => {
    const loadMySubmissions = async () => {
      try {
        const data = await apiGet('/api/appraisal/mine')
        setSubmissionCount(data.submissions.length)
        if (data.submissions.length > 0) {
          const latest = data.submissions[0]
          setFormData(prev => ({
            ...prev,
            personal: { ...prev.personal, ...latest.personal_info },
            teachingLoad: latest.personal_info?.teaching_load || prev.teachingLoad,
            publications: latest.publications?.length ? latest.publications : prev.publications,
            events: latest.events?.length ? latest.events : prev.events,
            projects: latest.projects?.length ? latest.projects : prev.projects,
            lectures: latest.lectures?.length ? latest.lectures : prev.lectures,
            awards: latest.personal_info?.awards?.length ? latest.personal_info.awards : prev.awards,
            mentorship: latest.personal_info?.mentorship?.length ? latest.personal_info.mentorship : prev.mentorship,
            consultancy: latest.personal_info?.consultancy?.length ? latest.personal_info.consultancy : prev.consultancy,
            community: latest.personal_info?.community?.length ? latest.personal_info.community : prev.community,
          }))
        }
      } catch {
        setSubmissionCount(0)
      }
    }

    loadMySubmissions()
  }, [])

  const handlePersonalChange = (e) => {
    setFormData({
      ...formData,
      personal: {
        ...formData.personal,
        [e.target.name]: e.target.value,
      },
    })
  }

  const handleTeachingLoadChange = (field, value) => {
    setFormData({
      ...formData,
      teachingLoad: {
        ...formData.teachingLoad,
        [field]: value,
      },
    })
  }

  const handleArrayChange = (section, index, field, value) => {
    const newArray = [...formData[section]]
    newArray[index][field] = value
    setFormData({
      ...formData,
      [section]: newArray,
    })
  }

  const addItem = (section) => {
    const templates = {
      publications: { title: '', journal: '', year: '' },
      events: { eventName: '', date: '', role: '' },
      projects: { title: '', fundingAgency: '', duration: '' },
      lectures: { subject: '', hoursPerWeek: '' },
      awards: { title: '', year: '', description: '' },
      mentorship: { menteeName: '', program: '', year: '' },
      consultancy: { project: '', agency: '', role: '' },
      community: { activity: '', date: '', role: '' },
    }
    setFormData({
      ...formData,
      [section]: [...formData[section], templates[section]],
    })
  }

  const removeItem = (section, index) => {
    setFormData({
      ...formData,
      [section]: formData[section].filter((_, i) => i !== index),
    })
  }

  const filterEmpty = (arr) => (arr || []).filter(item => Object.values(item).some(val => val && String(val).trim() !== ''))

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      await apiPost('/api/appraisal/submit', {
        personal: formData.personal,
        teachingLoad: formData.teachingLoad,
        publications: filterEmpty(formData.publications),
        events: filterEmpty(formData.events),
        projects: filterEmpty(formData.projects),
        lectures: filterEmpty(formData.lectures),
        awards: filterEmpty(formData.awards),
        mentorship: filterEmpty(formData.mentorship),
        consultancy: filterEmpty(formData.consultancy),
        community: filterEmpty(formData.community),
      })
      setMessage('Form submitted successfully')
      setSubmissionCount((count) => count + 1)
      // notify dashboard to reload submissions
      try {
        window.dispatchEvent(new Event('appraisals:updated'))
      } catch {}
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const sections = [
    { id: 'personal', label: 'Personal Info' },
    { id: 'teachingLoad', label: 'Teaching Load' },
    { id: 'publications', label: 'Research Publications' },
    { id: 'events', label: 'Events & Seminars' },
    { id: 'projects', label: 'Projects' },
    { id: 'lectures', label: 'Lectures & Teaching' },
    { id: 'awards', label: 'Awards & Recognition' },
    { id: 'mentorship', label: 'Mentorship' },
    { id: 'consultancy', label: 'Consultancy & Outreach' },
    { id: 'community', label: 'Community Service' },
  ]

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <div className="max-w-[1400px] mx-auto px-6 py-8 flex gap-8">
        <aside className="w-[240px] bg-surface border-r border-border-dark rounded-2xl p-5 h-[calc(100vh-7rem)] sticky top-20 overflow-y-auto">
          <h2 className="text-lg font-semibold gradient-text mb-6">Form Sections</h2>
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border-l-2 transition-all duration-200 ${
                  activeSection === section.id
                    ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10'
                    : 'border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
                }`}
              >
                {section.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1">
          <div className="glass rounded-2xl p-8">
            <h1 className="text-3xl font-semibold gradient-text mb-2">Faculty Self-Appraisal Form</h1>
            <p className="text-zinc-400 mb-6">Previous submissions: {submissionCount}</p>

            {message && (
              <div className="bg-green-500/10 border border-green-500/30 text-green-300 px-4 py-3 rounded-xl mb-6">
                {message}
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl mb-6">
                {error}
              </div>
            )}

            {activeSection === 'personal' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Personal Information</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.personal.name}
                      onChange={handlePersonalChange}
                      className="input-dark"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Employee Code</label>
                    <input
                      type="text"
                      name="empCode"
                      value={formData.personal.empCode}
                      onChange={handlePersonalChange}
                      className="input-dark"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Department</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.personal.department}
                      onChange={handlePersonalChange}
                      className="input-dark"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Designation</label>
                    <select
                      name="designation"
                      value={formData.personal.designation}
                      onChange={handlePersonalChange}
                      className="input-dark"
                    >
                      <option>Assistant Professor</option>
                      <option>Associate Professor</option>
                      <option>Professor</option>
                      <option>Lecturer</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'teachingLoad' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Teaching Load</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Courses Taught</label>
                    <input
                      type="text"
                      value={formData.teachingLoad.courses}
                      onChange={(e) => handleTeachingLoadChange('courses', e.target.value)}
                      className="input-dark"
                      placeholder="e.g., 4 courses"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Hours per Week</label>
                    <input
                      type="number"
                      value={formData.teachingLoad.hoursPerWeek}
                      onChange={(e) => handleTeachingLoadChange('hoursPerWeek', e.target.value)}
                      className="input-dark"
                      placeholder="e.g., 18"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Labs / Tutorials</label>
                    <input
                      type="text"
                      value={formData.teachingLoad.labs}
                      onChange={(e) => handleTeachingLoadChange('labs', e.target.value)}
                      className="input-dark"
                      placeholder="e.g., 2 lab sessions"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-300 mb-2">Tutorial Hours</label>
                    <input
                      type="text"
                      value={formData.teachingLoad.tutorials}
                      onChange={(e) => handleTeachingLoadChange('tutorials', e.target.value)}
                      className="input-dark"
                      placeholder="e.g., 4 hours"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'publications' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Research Publications</h2>
                {formData.publications.map((pub, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Publication Title</label>
                        <input
                          type="text"
                          value={pub.title}
                          onChange={(e) =>
                            handleArrayChange('publications', index, 'title', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Journal/Conference</label>
                        <input
                          type="text"
                          value={pub.journal}
                          onChange={(e) =>
                            handleArrayChange('publications', index, 'journal', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter journal name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Year</label>
                        <input
                          type="text"
                          value={pub.year}
                          onChange={(e) =>
                            handleArrayChange('publications', index, 'year', e.target.value)
                          }
                          className="input-dark"
                          placeholder="2024"
                        />
                      </div>
                    </div>
                    {formData.publications.length > 1 && (
                      <button
                        onClick={() => removeItem('publications', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('publications')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'events' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Events & Seminars</h2>
                {formData.events.map((event, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Event Name</label>
                        <input
                          type="text"
                          value={event.eventName}
                          onChange={(e) =>
                            handleArrayChange('events', index, 'eventName', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter event name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Date</label>
                        <input
                          type="date"
                          value={event.date}
                          onChange={(e) =>
                            handleArrayChange('events', index, 'date', e.target.value)
                          }
                          className="input-dark"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Your Role</label>
                        <input
                          type="text"
                          value={event.role}
                          onChange={(e) =>
                            handleArrayChange('events', index, 'role', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Speaker, Attendee, etc."
                        />
                      </div>
                    </div>
                    {formData.events.length > 1 && (
                      <button
                        onClick={() => removeItem('events', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('events')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'projects' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Projects</h2>
                {formData.projects.map((project, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Project Title</label>
                        <input
                          type="text"
                          value={project.title}
                          onChange={(e) =>
                            handleArrayChange('projects', index, 'title', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter project title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Funding Agency</label>
                        <input
                          type="text"
                          value={project.fundingAgency}
                          onChange={(e) =>
                            handleArrayChange('projects', index, 'fundingAgency', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter agency name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Duration</label>
                        <input
                          type="text"
                          value={project.duration}
                          onChange={(e) =>
                            handleArrayChange('projects', index, 'duration', e.target.value)
                          }
                          className="input-dark"
                          placeholder="e.g., 2 years"
                        />
                      </div>
                    </div>
                    {formData.projects.length > 1 && (
                      <button
                        onClick={() => removeItem('projects', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('projects')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'lectures' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Lectures & Teaching</h2>
                {formData.lectures.map((lecture, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Subject</label>
                        <input
                          type="text"
                          value={lecture.subject}
                          onChange={(e) =>
                            handleArrayChange('lectures', index, 'subject', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter subject name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Hours per Week</label>
                        <input
                          type="number"
                          value={lecture.hoursPerWeek}
                          onChange={(e) =>
                            handleArrayChange('lectures', index, 'hoursPerWeek', e.target.value)
                          }
                          className="input-dark"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    {formData.lectures.length > 1 && (
                      <button
                        onClick={() => removeItem('lectures', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('lectures')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'awards' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Awards & Recognition</h2>
                {formData.awards.map((award, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Award Title</label>
                        <input
                          type="text"
                          value={award.title}
                          onChange={(e) =>
                            handleArrayChange('awards', index, 'title', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter award title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Year</label>
                        <input
                          type="text"
                          value={award.year}
                          onChange={(e) =>
                            handleArrayChange('awards', index, 'year', e.target.value)
                          }
                          className="input-dark"
                          placeholder="2024"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Description</label>
                        <input
                          type="text"
                          value={award.description}
                          onChange={(e) =>
                            handleArrayChange('awards', index, 'description', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Brief description"
                        />
                      </div>
                    </div>
                    {formData.awards.length > 1 && (
                      <button
                        onClick={() => removeItem('awards', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('awards')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'mentorship' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Mentorship</h2>
                {formData.mentorship.map((mentee, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Mentee Name</label>
                        <input
                          type="text"
                          value={mentee.menteeName}
                          onChange={(e) =>
                            handleArrayChange('mentorship', index, 'menteeName', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter mentee name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Program</label>
                        <input
                          type="text"
                          value={mentee.program}
                          onChange={(e) =>
                            handleArrayChange('mentorship', index, 'program', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Project, thesis, etc."
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Year</label>
                        <input
                          type="text"
                          value={mentee.year}
                          onChange={(e) =>
                            handleArrayChange('mentorship', index, 'year', e.target.value)
                          }
                          className="input-dark"
                          placeholder="2024"
                        />
                      </div>
                    </div>
                    {formData.mentorship.length > 1 && (
                      <button
                        onClick={() => removeItem('mentorship', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('mentorship')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'consultancy' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Consultancy & Outreach</h2>
                {formData.consultancy.map((item, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Project</label>
                        <input
                          type="text"
                          value={item.project}
                          onChange={(e) =>
                            handleArrayChange('consultancy', index, 'project', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Enter project name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Agency</label>
                        <input
                          type="text"
                          value={item.agency}
                          onChange={(e) =>
                            handleArrayChange('consultancy', index, 'agency', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Funding agency"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Role</label>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) =>
                            handleArrayChange('consultancy', index, 'role', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Consultant, Advisor"
                        />
                      </div>
                    </div>
                    {formData.consultancy.length > 1 && (
                      <button
                        onClick={() => removeItem('consultancy', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('consultancy')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            {activeSection === 'community' && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">Community Service</h2>
                {formData.community.map((item, index) => (
                  <div key={index} className="border border-white/10 rounded-xl p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Activity</label>
                        <input
                          type="text"
                          value={item.activity}
                          onChange={(e) =>
                            handleArrayChange('community', index, 'activity', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Community event"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Date</label>
                        <input
                          type="date"
                          value={item.date}
                          onChange={(e) =>
                            handleArrayChange('community', index, 'date', e.target.value)
                          }
                          className="input-dark"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-2">Your Role</label>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) =>
                            handleArrayChange('community', index, 'role', e.target.value)
                          }
                          className="input-dark"
                          placeholder="Organizer, Volunteer"
                        />
                      </div>
                    </div>
                    {formData.community.length > 1 && (
                      <button
                        onClick={() => removeItem('community', index)}
                        className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-all duration-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addItem('community')}
                  className="px-4 py-2 rounded-xl border border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  + Add Another
                </button>
              </div>
            )}

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary text-white font-semibold px-7 py-3 rounded-xl disabled:opacity-60 transition-all duration-200"
              >
                {loading ? 'Submitting...' : 'Submit Form'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
