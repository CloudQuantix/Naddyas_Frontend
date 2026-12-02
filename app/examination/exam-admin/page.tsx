'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ExaminationAdminPanel from './ExaminationAdminPanel'
import {
  EXAM_COORDINATOR_SESSION_KEY,
  verifyExamCoordinatorCredentials,
  clearExamCoordinatorSession,
  setExamCoordinatorSession,
} from '@/app/lib/examCoordinatorAuth'
import examStyles from '../Examination.module.css'
import styles from './ExamCoordinator.module.css'

export default function ExamCoordinatorPage() {
  const router = useRouter()
  const [hydrated, setHydrated] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const isAuthed = sessionStorage.getItem(EXAM_COORDINATOR_SESSION_KEY) === 'true'
    setHydrated(true)
    setLoggedIn(isAuthed)
    if (!isAuthed) {
      router.replace('/examination')
    }
  }, [router])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    if (verifyExamCoordinatorCredentials(username.trim(), password)) {
      setExamCoordinatorSession()
      setLoggedIn(true)
      setPassword('')
    } else {
      setError('Invalid username or password.')
    }
    setBusy(false)
  }

  const handleLogout = () => {
    clearExamCoordinatorSession()
    setLoggedIn(false)
    setUsername('')
    setPassword('')
    router.replace('/examination')
  }

  if (!hydrated || !loggedIn) {
    return (
      <main className={examStyles.main}>
        <p className={examStyles.loading}>Loading…</p>
      </main>
    )
  }

  return (
    <main className={examStyles.main}>
      <div className={`${examStyles.container} ${styles.fullWidthContainer}`}>
        <div className={styles.toolbar}>
          <Link href="/examination">← Notice</Link>
          <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
            Sign out
          </button>
        </div>
        <ExaminationAdminPanel />
      </div>
    </main>
  )
}
