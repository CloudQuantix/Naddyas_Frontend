'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { EXAMINATION_BRANCHES } from './branches'
import { MARKS_ENTRY_TOKEN_KEY, MARKS_ENTRY_BRANCH_KEY } from '@/app/lib/marksEntryOptions'
import { verifyExamCoordinatorCredentials, setExamCoordinatorSession } from '@/app/lib/examCoordinatorAuth'
import styles from './ExaminationLogin.module.css'

type ExamRole = 'marks-entry' | 'exam-coordinator'

export default function ExaminationPage() {
  const [role, setRole] = useState<ExamRole>('marks-entry')
  const [branch, setBranch] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [branchOptions, setBranchOptions] = useState(EXAMINATION_BRANCHES)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/branches')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.data) && data.data.length > 0) {
          setBranchOptions(
            data.data.map((b: { name: string }) => ({
              value: b.name,
              label: b.name,
            }))
          )
        }
      })
      .catch(() => {
        // Fallback to static EXAMINATION_BRANCHES
      })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (role === 'marks-entry' && !branch) {
      setError('Please select a branch.')
      return
    }

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.')
      return
    }

    setLoading(true)
    try {
      if (role === 'marks-entry') {
        const res = await fetch('/api/examination/marks-entry/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: username.trim().toLowerCase(),
            password,
            branch,
          }),
        })
        const data = await res.json()
        if (!data.success) {
          setError(data.error || 'Login failed.')
          setLoading(false)
          return
        }
        sessionStorage.setItem(MARKS_ENTRY_TOKEN_KEY, data.token)
        const serverBranch = data.manager?.branch != null ? String(data.manager.branch).trim() : ''
        sessionStorage.setItem(MARKS_ENTRY_BRANCH_KEY, serverBranch || branch)
        router.push('/examination/marks-entry')
      } else {
        if (!verifyExamCoordinatorCredentials(username.trim(), password)) {
          setError('Invalid username or password.')
          setLoading(false)
          return
        }
        setExamCoordinatorSession()
        router.push('/examination/exam-admin')
      }
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className={styles.pageWrapper}>
      <Link href="/" className={styles.backLink}>
        &larr; Back to Website
      </Link>
      <div className={styles.card}>
        <div className={styles.header}>
          <img
            src="/images/swargumphan-logo.png"
            alt="Swargumphan Sangeet Vidyalaya"
            className={styles.logo}
          />
          <h1 className={styles.title}>Examination Portal</h1>
        </div>

        <div className={styles.roleSelector} role="tablist" aria-label="Select login role">
          <div
            className={`${styles.roleSlider} ${role === 'exam-coordinator' ? styles.roleSliderRight : ''}`}
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            aria-selected={role === 'marks-entry'}
            className={`${styles.roleBtn} ${role === 'marks-entry' ? styles.roleBtnActive : ''}`}
            onClick={() => {
              setRole('marks-entry')
              setError('')
            }}
          >
            Marks Entry
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'exam-coordinator'}
            className={`${styles.roleBtn} ${role === 'exam-coordinator' ? styles.roleBtnActive : ''}`}
            onClick={() => {
              setRole('exam-coordinator')
              setError('')
            }}
          >
            Exam Coordinator
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <p className={styles.error}>{error}</p>}

          <div
            className={`${styles.branchWrapper} ${role !== 'marks-entry' ? styles.branchWrapperHidden : ''}`}
            aria-hidden={role !== 'marks-entry'}
          >
            <div className={styles.field}>
              <label htmlFor="exam-branch" className={styles.label}>
                Branch
              </label>
              <select
                id="exam-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className={styles.input}
                disabled={loading || role !== 'marks-entry'}
                required={role === 'marks-entry'}
              >
                <option value="">Select Branch</option>
                {branchOptions.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="exam-username" className={styles.label}>
              Username
            </label>
            <input
              id="exam-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={role === 'marks-entry' ? 'Enter Marks Entry username' : 'Enter Exam Coordinator username'}
              className={styles.input}
              disabled={loading}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="exam-password" className={styles.label}>
              Password
            </label>
            <input
              id="exam-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className={styles.input}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading
              ? 'Signing in...'
              : role === 'marks-entry'
                ? 'Login as Marks Entry'
                : 'Login as Exam Coordinator'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: '#6b7280' }}>
          Powered by CloudQuantix Technologies
        </p>
      </div>
    </main>
  )
}
