'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '../dashboard/AdminLayout'
import layoutStyles from '../dashboard/AdminLayout.module.css'

interface StudentRecord {
  admission_id: number
  form_no: string | null
  full_name: string
  branch: string
  phone: string | null
  diploma_admission_year: string | null
  program_type?: string | null
}

const DIPLOMA_YEARS = ['First Year', 'Second Year', 'Third Year']
const DEGREE_YEARS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year']

export default function PromoteStudentsPage() {
  const router = useRouter()
  const [students, setStudents] = useState<StudentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBranch, setSelectedBranch] = useState('all')
  const [selectedProgram, setSelectedProgram] = useState('all')
  const [selectedYear, setSelectedYear] = useState('all')
  const [targetYears, setTargetYears] = useState<Record<number, string>>({})
  const [savingId, setSavingId] = useState<number | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const getProgram = (s: StudentRecord) => {
    if ((s.program_type || '').toLowerCase() === 'degree' || s.diploma_admission_year === 'Fourth Year') {
      return 'Degree'
    }
    return 'Diploma'
  }

  const getYearOptions = (s: StudentRecord) =>
    getProgram(s) === 'Degree' ? DEGREE_YEARS : DIPLOMA_YEARS

  const getNextYear = (s: StudentRecord) => {
    const opts = getYearOptions(s)
    const idx = opts.indexOf(s.diploma_admission_year || 'First Year')
    if (idx >= 0 && idx < opts.length - 1) return opts[idx + 1]
    return opts[opts.length - 1]
  }

  useEffect(() => {
    const adminRole = localStorage.getItem('adminRole')
    const isRoot = localStorage.getItem('isRootAdmin') === 'true'
    const isBranch = localStorage.getItem('isBranchAdmin') === 'true'
    if (!adminRole && !isRoot && !isBranch) {
      router.push('/admin/login')
      return
    }

    const fetchStudents = async () => {
      try {
        const res = await fetch('/api/admin/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adminRole: adminRole || (isRoot ? 'root' : 'branch'),
            adminBranch: localStorage.getItem('adminBranch') || '',
          }),
        })
        const data = await res.json()
        if (data.success && Array.isArray(data.data)) {
          setStudents(data.data)
          const initialTargets: Record<number, string> = {}
          data.data.forEach((s: StudentRecord) => {
            initialTargets[s.admission_id] = getNextYear(s)
          })
          setTargetYears(initialTargets)
        }
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    fetchStudents()
  }, [router])

  const handlePromote = async (student: StudentRecord) => {
    const nextYear = targetYears[student.admission_id] || getNextYear(student)
    setSavingId(student.admission_id)
    setMessage(null)
    try {
      const res = await fetch(`/api/admin/students/${student.admission_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ diplomaAdmissionYear: nextYear }),
      })
      const data = await res.json()
      if (data.success) {
        setStudents((prev) =>
          prev.map((s) =>
            s.admission_id === student.admission_id ? { ...s, diploma_admission_year: nextYear } : s
          )
        )
        setMessage(`Promoted ${student.full_name} to ${nextYear}.`)
      } else {
        setMessage(data.error || 'Failed to promote student.')
      }
    } catch {
      setMessage('Network error while promoting student.')
    } finally {
      setSavingId(null)
    }
  }

  const branches = Array.from(new Set(students.map((s) => s.branch).filter(Boolean)))
  const filtered = students.filter((s) => {
    if (selectedBranch !== 'all' && s.branch !== selectedBranch) return false
    if (selectedProgram !== 'all' && getProgram(s) !== selectedProgram) return false
    if (selectedYear !== 'all' && (s.diploma_admission_year || 'First Year') !== selectedYear) return false
    return true
  })

  return (
    <AdminLayout title="Promote Students">
      <div className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionHeader}>
          <h2>Promote Students</h2>
          <p>Promote students year-wise (1st, 2nd, 3rd Year for Diploma; 1st, 2nd, 3rd, 4th Year for Degree)</p>
        </div>
        <div className={layoutStyles.sectionBody}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            >
              <option value="all">All Branches</option>
              {branches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            >
              <option value="all">All Programs</option>
              <option value="Diploma">Diploma</option>
              <option value="Degree">Degree</option>
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            >
              <option value="all">All Years</option>
              {DEGREE_YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {message && (
            <p style={{ padding: '10px 14px', borderRadius: '8px', background: '#e0f2fe', color: '#0c4a6e', fontWeight: 600 }}>
              {message}
            </p>
          )}

          {loading ? (
            <p>Loading students...</p>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', background: '#ffffff' }}>
                <thead>
                  <tr style={{ background: '#e0f2fe', color: '#0c4a6e', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Form No</th>
                    <th style={{ padding: '12px 14px' }}>Student Name</th>
                    <th style={{ padding: '12px 14px' }}>Branch</th>
                    <th style={{ padding: '12px 14px' }}>Program</th>
                    <th style={{ padding: '12px 14px' }}>Current Year</th>
                    <th style={{ padding: '12px 14px' }}>Promote To</th>
                    <th style={{ padding: '12px 14px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const options = getYearOptions(s)
                    return (
                      <tr key={s.admission_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 14px' }}>{s.form_no || '—'}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 600 }}>{s.full_name}</td>
                        <td style={{ padding: '10px 14px' }}>{s.branch}</td>
                        <td style={{ padding: '10px 14px' }}>{getProgram(s)}</td>
                        <td style={{ padding: '10px 14px' }}>{s.diploma_admission_year || 'First Year'}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <select
                            value={targetYears[s.admission_id] || getNextYear(s)}
                            onChange={(e) =>
                              setTargetYears((prev) => ({ ...prev, [s.admission_id]: e.target.value }))
                            }
                            style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                          >
                            {options.map((y) => (
                              <option key={y} value={y}>{y}</option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <button
                            type="button"
                            disabled={savingId === s.admission_id}
                            onClick={() => handlePromote(s)}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '6px',
                              border: 'none',
                              background: '#0284c7',
                              color: '#ffffff',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {savingId === s.admission_id ? 'Saving...' : 'Promote'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}

