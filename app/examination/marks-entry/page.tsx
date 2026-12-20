'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import styles from '../MarksEntry.module.css'
import { downloadSwargumphanMarksPdf } from '../marksEntryPdf'
import { EXAMINATION_BRANCHES } from '../branches'
import {
    DIPLOMA_YEARS,
    INSTRUMENT_OPTIONS,
    VOCAL_OPTIONS,
    DANCE_OPTIONS,
    EXAM_TYPE_OPTIONS,
    SESSION_LABEL_OPTIONS,
    MARKS_ENTRY_TOKEN_KEY,
    MARKS_ENTRY_BRANCH_KEY,
} from '@/app/lib/marksEntryOptions'

type SheetStatus = 'draft' | 'locked' | 'submitted'

interface StudentRow {
    admissionId: number
    fullName: string
    formNo: string
    seatNo: string
    examSubmitted: boolean
    marks: number | null
}

async function api(path: string, init: RequestInit = {}) {
    const url = `/api/examination/marks-entry/${path.replace(/^\//, '')}`
    const token =
        typeof window !== 'undefined' ? sessionStorage.getItem(MARKS_ENTRY_TOKEN_KEY) : null
    const headers: Record<string, string> = { ...(init.headers as Record<string, string>) }
    if (token) headers['Authorization'] = `Bearer ${token}`
    if (init.body != null) headers['Content-Type'] = 'application/json'
    return fetch(url, {
        ...init,
        headers,
        cache: 'no-store',
    })
}

function marksInputsFromStudents(students: StudentRow[]): Record<number, string> {
    const o: Record<number, string> = {}
    for (const s of students) {
        o[s.admissionId] = s.marks != null ? String(s.marks) : ''
    }
    return o
}

export default function MarksEntryPage() {
    const router = useRouter()
    const [gateLoading, setGateLoading] = useState(true)
    const [marksEntryEnabled, setMarksEntryEnabled] = useState(false)

    const [step, setStep] = useState<'login' | 'criteria' | 'entry'>('login')
    const [activeTab, setActiveTab] = useState<'marks-entry' | 'result-download'>('marks-entry')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [branch, setBranch] = useState('')
    const [managerName, setManagerName] = useState('')

    const [courseType, setCourseType] = useState('')
    const [diplomaYear, setDiplomaYear] = useState('')
    const [instrumentalSubject, setInstrumentalSubject] = useState('')
    const [vocalSubject, setVocalSubject] = useState('')
    const [danceSubject, setDanceSubject] = useState('')
    const [examType, setExamType] = useState('')
    const [sessionLabel, setSessionLabel] = useState('')

    const [sheetId, setSheetId] = useState<number | null>(null)
    const [sheetStatus, setSheetStatus] = useState<SheetStatus>('draft')
    const [maxMark, setMaxMark] = useState(25)
    const [marksHeader, setMarksHeader] = useState('')
    const [students, setStudents] = useState<StudentRow[]>([])
    const [markInputs, setMarkInputs] = useState<Record<number, string>>({})

    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [message, setMessage] = useState<string | null>(null)

    useEffect(() => {
        const check = async () => {
            try {
                const res = await fetch('/api/examination', { cache: 'no-store' })
                const data = await res.json()
                if (data.success && data.marksEntryEnabled) {
                    setMarksEntryEnabled(true)
                } else {
                    setMarksEntryEnabled(false)
                    router.replace('/examination')
                }
            } catch {
                router.replace('/examination')
            } finally {
                setGateLoading(false)
            }
        }
        check()
    }, [router])

    useEffect(() => {
        if (!marksEntryEnabled || gateLoading) return
        const token = sessionStorage.getItem(MARKS_ENTRY_TOKEN_KEY)
        if (token) {
            const storedBranch = sessionStorage.getItem(MARKS_ENTRY_BRANCH_KEY)
            if (storedBranch) setBranch(storedBranch)
            setStep('criteria')
        }
    }, [marksEntryEnabled, gateLoading])

    const handleMusicInstrumental = (v: string) => {
        setInstrumentalSubject(v)
        if (v) {
            setVocalSubject('')
            setDanceSubject('')
        }
    }
    const handleMusicVocal = (v: string) => {
        setVocalSubject(v)
        if (v) {
            setInstrumentalSubject('')
            setDanceSubject('')
        }
    }
    const handleMusicDance = (v: string) => {
        setDanceSubject(v)
        if (v) {
            setInstrumentalSubject('')
            setVocalSubject('')
        }
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setMessage(null)
        setBusy(true)
        try {
            const res = await api('login', {
                method: 'POST',
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password,
                    branch,
                }),
            })
            const data = await res.json()
            if (!data.success) {
                setError(data.error || 'Login failed.')
                return
            }
            sessionStorage.setItem(MARKS_ENTRY_TOKEN_KEY, data.token)
            const serverBranch = data.manager?.branch != null ? String(data.manager.branch).trim() : ''
            if (serverBranch) sessionStorage.setItem(MARKS_ENTRY_BRANCH_KEY, serverBranch)
            setBranch(serverBranch || branch)
            setManagerName(data.manager?.name || '')
            setPassword('')
            setStep('criteria')
            setMessage('Signed in. Select filters and load students.')
        } catch {
            setError('Network error.')
        } finally {
            setBusy(false)
        }
    }

    const handleLogout = () => {
        sessionStorage.removeItem(MARKS_ENTRY_TOKEN_KEY)
        sessionStorage.removeItem(MARKS_ENTRY_BRANCH_KEY)
        setStep('login')
        setSheetId(null)
        setStudents([])
        setMarkInputs({})
        setMessage(null)
        router.push('/')
    }

    const handleLoadStudents = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setMessage(null)
        const musicCount = [instrumentalSubject, vocalSubject, danceSubject].filter(Boolean).length
        if (musicCount !== 1) {
            setError('Select exactly one music preference (Instrumental, Vocal, or Dance).')
            return
        }
        if (!diplomaYear || !examType || !sessionLabel) {
            setError('Please complete all fields.')
            return
        }
        setBusy(true)
        try {
            const res = await api('session', {
                method: 'POST',
                body: JSON.stringify({
                    diplomaYear,
                    instrumentalSubject: instrumentalSubject || '',
                    vocalSubject: vocalSubject || '',
                    danceSubject: danceSubject || '',
                    examType,
                    sessionLabel,
                }),
            })
            const data = await res.json()
            if (!data.success) {
                setError(data.error || 'Could not create list.')
                return
            }
            setSheetId(data.sheetId)
            setSheetStatus(data.status)
            if (data.branch != null && String(data.branch).trim() !== '') {
                const b = String(data.branch).trim()
                setBranch(b)
                sessionStorage.setItem(MARKS_ENTRY_BRANCH_KEY, b)
            }
            setMaxMark(data.maxMark)
            setMarksHeader(data.marksHeader)
            const list: StudentRow[] = (data.students || []).map((s: any) => ({
                admissionId: s.admissionId,
                fullName: s.fullName,
                formNo: s.formNo,
                seatNo: s.seatNo || '',
                examSubmitted: Boolean(s.examSubmitted),
                marks: s.marks ?? null,
            }))
            setStudents(list)
            setMarkInputs(marksInputsFromStudents(list))
            setStep('entry')
            setMessage(`Loaded ${list.length} student(s). Enter marks, then save.`)
        } catch {
            setError('Network error.')
        } finally {
            setBusy(false)
        }
    }

    const refreshSheet = useCallback(async () => {
        if (sheetId == null) return
        const res = await api(`session/${sheetId}`)
        const data = await res.json()
        if (!data.success) return
        setSheetStatus(data.status)
        if (data.branch != null && String(data.branch).trim() !== '') {
            const b = String(data.branch).trim()
            setBranch(b)
            sessionStorage.setItem(MARKS_ENTRY_BRANCH_KEY, b)
        }
        const list: StudentRow[] = (data.students || []).map((s: any) => ({
            admissionId: s.admissionId,
            fullName: s.fullName,
            formNo: s.formNo,
            seatNo: s.seatNo || '',
            examSubmitted: Boolean(s.examSubmitted),
            marks: s.marks ?? null,
        }))
        setStudents(list)
        setMarkInputs(marksInputsFromStudents(list))
    }, [sheetId])

    /** Build marks payload; if requireAllForLock, every student must have a valid number. */
    const buildMarksPayload = (requireAllForLock: boolean): Record<string, string | number> | null => {
        const marks: Record<string, string | number> = {}
        const eligibleStudents = students.filter((s) => s.examSubmitted)
        if (requireAllForLock && eligibleStudents.length === 0) {
            setError('No eligible students. Only students with submitted exam form can be marked.')
            return null
        }
        for (const s of students) {
            if (!s.examSubmitted) continue
            const raw = (markInputs[s.admissionId] ?? '').trim()
            if (raw === '') {
                if (requireAllForLock) {
                    setError('Enter marks for all students before locking.')
                    return null
                }
                marks[String(s.admissionId)] = ''
            } else {
                const n = parseFloat(raw)
                if (Number.isNaN(n)) {
                    setError(`Invalid mark for ${s.fullName}.`)
                    return null
                }
                if (n < 0 || n > maxMark) {
                    setError(`Marks must be between 0 and ${maxMark} for ${s.fullName}.`)
                    return null
                }
                marks[String(s.admissionId)] = n
            }
        }
        return marks
    }

    const persistMarks = async (requireAllForLock: boolean): Promise<boolean> => {
        if (sheetId == null || sheetStatus !== 'draft') return false
        setError(null)
        const marks = buildMarksPayload(requireAllForLock)
        if (!marks) return false
        try {
            const res = await api(`session/${sheetId}/marks`, {
                method: 'PUT',
                body: JSON.stringify({ marks }),
            })
            const data = await res.json()
            if (!data.success) {
                setError(data.error || 'Save failed.')
                return false
            }
            await refreshSheet()
            return true
        } catch {
            setError('Network error.')
            return false
        }
    }

    const handleSaveMarks = async () => {
        if (sheetId == null || sheetStatus !== 'draft') return
        setMessage(null)
        setBusy(true)
        const ok = await persistMarks(false)
        if (ok) setMessage('Marks saved.')
        setBusy(false)
    }

    const handleLock = async () => {
        if (sheetId == null) return
        setError(null)
        setMessage(null)
        setBusy(true)
        try {
            const ok = await persistMarks(true)
            if (!ok) return
            const res = await api(`session/${sheetId}/lock`, { method: 'POST', body: '{}' })
            const data = await res.json()
            if (!data.success) {
                setError(data.error || 'Lock failed.')
                return
            }
            setSheetStatus('locked')
            setMessage('Marks locked. Review and submit.')
            await refreshSheet()
        } catch {
            setError('Network error.')
        } finally {
            setBusy(false)
        }
    }

    const handleSubmitFinal = async () => {
        if (sheetId == null) return
        setBusy(true)
        setError(null)
        try {
            const res = await api(`session/${sheetId}/submit`, { method: 'POST', body: '{}' })
            const data = await res.json()
            if (!data.success) {
                setError(data.error || 'Submit failed.')
                return
            }
            setSheetStatus('submitted')
            setMessage('Submitted. You can download the PDF.')
            await refreshSheet()
        } catch {
            setError('Network error.')
        } finally {
            setBusy(false)
        }
    }

    const handleDownloadIndividualResult = async (student: StudentRow) => {
        setError(null)
        try {
            const res = await api(`student-result/${student.admissionId}`)
            const data = await res.json()
            if (!res.ok || !data?.success || !data?.student) {
                setError(data?.error || 'Could not load individual student result.')
                return
            }

            const w = window.open('', '_blank')
            if (!w) {
                setError('Please allow pop-ups in your browser to download the individual result.')
                return
            }

            const esc = (v: unknown) =>
                String(v ?? '')
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#39;')

            const markVal = (v: number | null | undefined) => (v == null ? '—' : String(v))
            const pct: number | null = data.total?.percentage ?? null
            let grade = '—'
            if (pct != null && !Number.isNaN(pct)) {
                if (pct >= 90) grade = 'A+ (Excellent / Outstanding)'
                else if (pct >= 80) grade = 'A (Very Good)'
                else if (pct >= 70) grade = 'B+ (Good)'
                else if (pct >= 60) grade = 'B (Above Average)'
                else if (pct >= 50) grade = 'C (Average / Pass)'
                else if (pct >= 40) grade = 'D (Pass / Minimum)'
                else grade = 'F (Fail)'
            }

            const logoUrl = `${window.location.origin}/letterhead-logo.png`
            const sessionDisplay = esc(sessionLabel || data.sessionLabel || 'April/May 2025-26')

            w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Result - ${esc(data.student.fullName)}</title>
  <style>
    @media print { @page { size: A4 portrait; margin: 10mm; } body { margin: 0; } .no-print { display: none; } }
    body { font-family: 'Times New Roman', serif; margin: 20px; color: #111827; background: #fff; }
    .sheet { border: 2px solid #0047AB; padding: 18px 22px; max-width: 780px; margin: 0 auto; }
    .logoTop { text-align: center; margin-bottom: 8px; }
    .logoTop .logo { width: 110px; height: 110px; object-fit: contain; }
    .headSolo { text-align: center; border-bottom: 2px solid #0047AB; padding-bottom: 10px; }
    .inst { font-size: 28px; font-weight: 700; color: #0047AB; line-height: 1.1; }
    .tag { font-size: 15px; font-weight: 600; margin-top: 4px; color: #374151; }
    .title { margin: 14px 0 6px; text-align: center; font-size: 20px; font-weight: 700; letter-spacing: 0.6px; color: #111827; }
    .sub { text-align: center; margin: 0 0 14px; font-size: 13px; font-weight: 600; color: #4b5563; }
    .meta { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
    .meta td { border: 1px solid #d1d5db; padding: 8px 10px; font-size: 13px; }
    .meta .k { font-weight: 700; width: 20%; background: #f3f6fb; color: #0f2d6b; }
    .result { width: 100%; border-collapse: collapse; margin-top: 8px; }
    .result th, .result td { border: 1px solid #9ca3af; padding: 9px 12px; font-size: 14px; text-align: center; }
    .result th { background: #0f2d6b; color: #ffffff; font-weight: 700; }
    .result td:first-child, .result th:first-child { text-align: left; }
    .total { font-weight: 700; background: #eff6ff; color: #0f2d6b; }
    .gradeScale { margin-top: 14px; font-size: 11.5px; color: #4b5563; line-height: 1.45; }
    .gradeScaleTitle { font-weight: 700; margin-bottom: 4px; color: #1f2937; }
    .examNotes { margin-top: 12px; font-size: 12px; line-height: 1.45; color: #374151; }
    .footer { display: flex; justify-content: space-between; margin-top: 28px; font-size: 13px; font-weight: 600; color: #111827; }
    .no-print { text-align: center; margin-top: 16px; }
    .no-print button { padding: 9px 18px; background: #0047AB; color: #fff; border: none; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer; margin: 0 6px; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="logoTop">
      <img class="logo" src="${logoUrl}" alt="Institute Logo" />
    </div>
    <div class="headSolo">
      <div class="inst">Swargumphan Sangeet Vidyalaya</div>
      <div class="tag">Begin your musical journey with us</div>
    </div>
    <div class="title">STUDENT RESULT SHEET</div>
    <p class="sub">Academic Session: ${sessionDisplay}</p>
    <table class="meta">
      <tr>
        <td class="k">Student Name</td><td>${esc(data.student.fullName)}</td>
        <td class="k">Admission ID</td><td>${esc(data.student.admissionId)}</td>
      </tr>
      <tr>
        <td class="k">Year</td><td>${esc(data.student.diplomaYear || diplomaYear || '—')}</td>
        <td class="k">Music Preference</td><td>${esc(data.student.musicPreference || '—')}</td>
      </tr>
      <tr>
        <td class="k">Form No</td><td>${esc(data.student.formNo || student.formNo || '—')}</td>
        <td class="k">Seat No</td><td>${esc(data.student.seatNo || student.seatNo || '—')}</td>
      </tr>
      <tr>
        <td class="k">Branch</td><td colspan="3">${esc(data.student.branch || branch || '—')}</td>
      </tr>
    </table>
    <table class="result">
      <thead>
        <tr><th>Exam</th><th>Marks Obtained</th><th>Maximum Marks</th></tr>
      </thead>
      <tbody>
        <tr><td>ISE I (Internal Semester Exam I)</td><td>${markVal(data.marks?.ISE_I)}</td><td>${data.maxMarks?.ISE_I ?? 25}</td></tr>
        <tr><td>ISE II (Internal Semester Exam II)</td><td>${markVal(data.marks?.ISE_II)}</td><td>${data.maxMarks?.ISE_II ?? 25}</td></tr>
        <tr><td>ESE (End Semester Examination)</td><td>${markVal(data.marks?.ESE)}</td><td>${data.maxMarks?.ESE ?? 50}</td></tr>
        <tr class="total"><td>Total</td><td>${data.total?.obtained != null ? data.total.obtained : '—'}</td><td>${data.total?.max ?? 100}</td></tr>
        <tr class="total"><td>Percentage</td><td colspan="2">${pct != null ? pct + '%' : '—'}</td></tr>
        <tr class="total"><td>Grade</td><td colspan="2">${esc(grade)}</td></tr>
      </tbody>
    </table>
    <div class="gradeScale">
      <div class="gradeScaleTitle">Grading Scale (Reference)</div>
      <div>90% – 100% → A+ (Excellent / Outstanding)</div>
      <div>80% – 89% → A (Very Good)</div>
      <div>70% – 79% → B+ (Good)</div>
      <div>60% – 69% → B (Above Average)</div>
      <div>50% – 59% → C (Average / Pass)</div>
      <div>40% – 49% → D (Pass / Minimum)</div>
      <div>Below 40% → F (Fail)</div>
    </div>
    <div class="examNotes">
      ISE I (Internal Semester Examination I) – Conducted in Semester I<br/>
      ISE II (Internal Semester Examination II) – Conducted in Semester II<br/>
      ESE (End Semester Examination) – Conducted once at the end of the academic year
    </div>
    <div class="footer">
      <span>Verified by Examination Cell</span>
      <span>Authorized Signature</span>
    </div>
  </div>
  <div class="no-print">
    <button onclick="window.print()">Print / Save PDF</button>
    <button onclick="window.close()">Close</button>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`)
            w.document.close()
        } catch {
            setError('Could not generate individual student result.')
        }
    }

    const handleDownloadPdf = async () => {
        if (!students.length || sheetStatus !== 'submitted' || sheetId == null) return
        const examTypeDisplay =
            EXAM_TYPE_OPTIONS.find((o) => o.value === examType)?.label ?? examType
        let musicPreferenceLine = ''
        if (instrumentalSubject) musicPreferenceLine = `Music preference — Instrumental: ${instrumentalSubject}`
        else if (vocalSubject) musicPreferenceLine = `Music preference — Vocal: ${vocalSubject}`
        else if (danceSubject) musicPreferenceLine = `Music preference — Dance: ${danceSubject}`
        const branchDisplay =
            EXAMINATION_BRANCHES.find((b) => b.value === branch)?.label ?? branch
        try {
            await downloadSwargumphanMarksPdf({
                sheetId,
                branch,
                branchDisplay,
                sessionLabel,
                diplomaYear,
                examType,
                examTypeDisplay,
                maxMark,
                marksHeader,
                students: students.map((s) => ({
                    admissionId: s.admissionId,
                    fullName: s.fullName,
                    formNo: s.formNo,
                    seatNo: s.seatNo,
                    marks: s.marks,
                })),
                musicPreferenceLine: musicPreferenceLine || undefined,
            })
        } catch {
            setError('Could not generate PDF.')
        }
    }

    const backToCriteria = () => {
        setStep('criteria')
        setSheetId(null)
        setStudents([])
        setMarkInputs({})
        setMessage(null)
        setError(null)
    }

    if (gateLoading) {
        return (
            <main className={styles.main}>
                <p className={styles.loading}>Loading…</p>
            </main>
        )
    }

    if (!marksEntryEnabled) {
        return null
    }

    return (
        <div className={styles.shell}>
            {/* Left Sidebar */}
            <aside className={styles.sidebar} style={{
                width: '260px',
                background: '#0047AB',
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                flexShrink: 0,
                boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
            }}>
                <div style={{
                    padding: '20px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                }}>
                    <img
                        src="/letterhead-logo.png"
                        alt="Swargumphan Sangeet Vidyalaya"
                        style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '6px', background: '#fff', padding: '2px' }}
                    />
                    <span style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.3, color: '#ffffff' }}>
                        Swargumphan Sangeet Vidyalaya
                    </span>
                </div>

                <nav style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <button
                        type="button"
                        onClick={() => setActiveTab('marks-entry')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '13px 16px',
                            borderRadius: '10px',
                            border: 'none',
                            background: activeTab === 'marks-entry' ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                            color: '#ffffff',
                            fontWeight: activeTab === 'marks-entry' ? 600 : 400,
                            fontSize: '15px',
                            cursor: 'pointer',
                        }}
                    >
                        Mark Entry
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('result-download')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '13px 16px',
                            borderRadius: '10px',
                            border: 'none',
                            background: activeTab === 'result-download' ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                            color: '#ffffff',
                            fontWeight: activeTab === 'result-download' ? 600 : 400,
                            fontSize: '15px',
                            cursor: 'pointer',
                        }}
                    >
                        Result Download
                    </button>
                </nav>

                {step !== 'login' && (
                    <div style={{ padding: '20px 12px', borderTop: '1px solid rgba(255, 255, 255, 0.15)' }}>
                        <button
                            type="button"
                            onClick={handleLogout}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '10px',
                                border: '1px solid rgba(255, 255, 255, 0.35)',
                                background: 'rgba(255, 255, 255, 0.1)',
                                color: '#ffffff',
                                fontWeight: 600,
                                cursor: 'pointer',
                            }}
                        >
                            Logout
                        </button>
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <header className={styles.topbar} style={{
                    background: '#0047AB',
                    color: '#ffffff',
                    padding: '16px 30px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                }}>
                    <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#ffffff' }}>
                        {activeTab === 'result-download' ? 'Result Download' : 'Mark Entry'}
                    </h1>
                    {branch && (
                        <span style={{
                            background: 'rgba(255, 255, 255, 0.18)',
                            padding: '6px 14px',
                            borderRadius: '999px',
                            fontSize: '14px',
                            fontWeight: 600,
                        }}>
                            Branch: {branch}
                        </span>
                    )}
                </header>

                <main className={styles.dashboardMain}>
                    {activeTab === 'result-download' ? (
                        <div className={styles.dashboardContent}>
                            <div className={styles.dashboardStack}>
                                <section className={styles.hero}>
                                    <div>
                                        <h2>Download Student Marksheet</h2>
                                        <p>Choose the exam details to view students and download the submitted marksheet.</p>
                                    </div>
                                </section>
                                <section className={`${styles.card} ${styles.filtersCard}`}>
                                    <form onSubmit={handleLoadStudents} className={`${styles.filtersForm} ${styles.resultFilters}`}>
                                        <div className={styles.field}>
                                            <label htmlFor="result-course">Course</label>
                                            <select
                                                id="result-course"
                                                value={courseType}
                                                onChange={(e) => {
                                                    setCourseType(e.target.value)
                                                    setDiplomaYear('')
                                                }}
                                                required
                                            >
                                                <option value="">Select Course</option>
                                                <option value="Diploma">Diploma</option>
                                                <option value="Degree">Degree</option>
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="result-diploma">Diploma / Degree Year</label>
                                            <select id="result-diploma" value={diplomaYear} onChange={(e) => setDiplomaYear(e.target.value)} required>
                                                <option value="">Select year</option>
                                                {(courseType === 'Degree'
                                                    ? ['First Year', 'Second Year', 'Third Year', 'Fourth Year']
                                                    : DIPLOMA_YEARS
                                                ).map((year) => <option key={year} value={year}>{year}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="result-instrument">Instrumental</label>
                                            <select id="result-instrument" value={instrumentalSubject} onChange={(e) => handleMusicInstrumental(e.target.value)} disabled={!!(vocalSubject || danceSubject)}>
                                                <option value="">Select instrument</option>
                                                {INSTRUMENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="result-vocal">Vocal</label>
                                            <select id="result-vocal" value={vocalSubject} onChange={(e) => handleMusicVocal(e.target.value)} disabled={!!(instrumentalSubject || danceSubject)}>
                                                <option value="">Select vocal style</option>
                                                {VOCAL_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="result-dance">Dance</label>
                                            <select id="result-dance" value={danceSubject} onChange={(e) => handleMusicDance(e.target.value)} disabled={!!(instrumentalSubject || vocalSubject)}>
                                                <option value="">Select dance style</option>
                                                {DANCE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="result-exam">Exam</label>
                                            <select id="result-exam" value={examType} onChange={(e) => setExamType(e.target.value)} required>
                                                <option value="">Select exam</option>
                                                {EXAM_TYPE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="result-session">Session</label>
                                            <select id="result-session" value={sessionLabel} onChange={(e) => setSessionLabel(e.target.value)} required>
                                                <option value="">Select session</option>
                                                {SESSION_LABEL_OPTIONS.map((session) => <option key={session} value={session}>{session}</option>)}
                                            </select>
                                        </div>
                                        <button type="submit" className={styles.submitBtn} disabled={busy}>{busy ? 'Loading…' : 'Load Students'}</button>
                                    </form>
                                </section>
                                {error && <p className={styles.error}>{error}</p>}
                                {message && <p className={styles.success}>{message}</p>}
                                <section className={`${styles.card} ${styles.studentsCard}`}>
                                    <div className={styles.resultHeading}>
                                        <h2>Student List{students.length ? ` (${students.length})` : ''}</h2>
                                        {students.length > 0 && <button type="button" className={styles.primaryBtn} onClick={handleDownloadPdf} disabled={busy || sheetStatus !== 'submitted'}>Download Marksheet</button>}
                                    </div>
                                    {students.length === 0 ? (
                                        <p className={styles.subtitle}>Select filters and load students to view the marksheet list.</p>
                                    ) : (
                                        <>
                                            {sheetStatus !== 'submitted' && <p className={styles.hint}>This marksheet becomes downloadable after marks are submitted. Current status: {sheetStatus}.</p>}
                                            <div className={styles.tableWrap}>
                                                <table className={styles.marksTable}>
                                                    <thead><tr><th>#</th><th>Form No</th><th>Seat No</th><th>Student Name</th><th>{marksHeader || 'Marks'}</th><th>Status</th><th>Action</th></tr></thead>
                                                    <tbody>{students.map((student, index) => (
                                                        <tr key={student.admissionId}>
                                                            <td>{index + 1}</td><td>{student.formNo || '—'}</td><td>{student.seatNo || '—'}</td><td>{student.fullName}</td>
                                                            <td>{student.marks == null ? '—' : `${student.marks} / ${maxMark}`}</td><td>{student.examSubmitted ? sheetStatus : 'Form incomplete'}</td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className={styles.secondaryBtn}
                                                                    onClick={() => handleDownloadIndividualResult(student)}
                                                                    disabled={busy}
                                                                >
                                                                    Download Result
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}</tbody>
                                                </table>
                                            </div>
                                        </>
                                    )}
                                </section>
                            </div>
                        </div>
                    ) : (
                    <div className={step === 'login' ? styles.container : styles.dashboardContent}>
                        <h1 className={styles.title}>Marks Entry</h1>
                        <p className={styles.subtitle}>
                            Sign in with branch manager email and password. Only students of your branch matching the filters appear.
                        </p>

                        {error && <p className={styles.error}>{error}</p>}
                        {message && <p className={styles.success}>{message}</p>}

                {step === 'login' && (
                    <div className={styles.card}>
                        <form onSubmit={handleLogin}>
                            <div className={styles.field}>
                                <label htmlFor="me-email">Email (branch manager)</label>
                                <input
                                    id="me-email"
                                    type="email"
                                    autoComplete="username"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="me-password">Password</label>
                                <input
                                    id="me-password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="me-branch">Branch</label>
                                <select
                                    id="me-branch"
                                    value={branch}
                                    onChange={(e) => setBranch(e.target.value)}
                                    required
                                >
                                    <option value="">Select branch</option>
                                    {EXAMINATION_BRANCHES.map((b) => (
                                        <option key={b.value} value={b.value}>
                                            {b.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button type="submit" className={styles.submitBtn} disabled={busy}>
                                {busy ? 'Signing in…' : 'Sign in'}
                            </button>
                        </form>
                    </div>
                )}

                {(step === 'criteria' || step === 'entry') && (
                    <div className={styles.dashboardStack}>
                    <div className={styles.hero} style={{
                        background: 'linear-gradient(135deg, #003580 0%, #0047AB 55%, #2563eb 100%)',
                        borderRadius: '14px',
                        padding: '1.5rem 2rem',
                        color: '#ffffff',
                        boxShadow: '0 6px 20px rgba(0, 71, 171, 0.2)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                                Enter Student Marks
                            </h2>
                            <p style={{ margin: '0.35rem 0 0', fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.9)' }}>
                                Select filters below to view students and enter marks
                            </p>
                        </div>
                        {managerName && (
                            <div style={{
                                background: 'rgba(255, 255, 255, 0.16)',
                                padding: '0.5rem 1rem',
                                borderRadius: '10px',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                            }}>
                                {managerName}
                            </div>
                        )}
                    </div>
                    <div className={`${styles.card} ${styles.filtersCard}`}>
                        <p className={styles.metaLine}>
                            Signed in{managerName ? ` as ${managerName}` : ''}.
                            <button type="button" className={styles.dangerBtn} style={{ marginLeft: 12 }} onClick={handleLogout}>
                                Sign out
                            </button>
                        </p>
                        <form onSubmit={handleLoadStudents} className={styles.filtersForm}>
                            <div className={styles.field} style={{ marginBottom: 0 }}>
                                <label htmlFor="me-course">Course</label>
                                <select
                                    id="me-course"
                                    value={courseType}
                                    onChange={(e) => {
                                        setCourseType(e.target.value)
                                        setDiplomaYear('')
                                    }}
                                    required
                                >
                                    <option value="">Select Course</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Degree">Degree</option>
                                </select>
                            </div>
                            <div className={styles.field} style={{ marginBottom: 0 }}>
                                <label htmlFor="me-diploma">Diploma / Degree Year</label>
                                <select
                                    id="me-diploma"
                                    value={diplomaYear}
                                    onChange={(e) => setDiplomaYear(e.target.value)}
                                    required
                                >
                                    <option value="">Select year</option>
                                    {(courseType === 'Degree'
                                        ? ['First Year', 'Second Year', 'Third Year', 'Fourth Year']
                                        : DIPLOMA_YEARS
                                    ).map((y) => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.field} style={{ marginBottom: 0 }}>
                                <label htmlFor="me-inst">Instrumental</label>
                                    <select
                                        className={styles.selectFull}
                                        value={instrumentalSubject}
                                        onChange={(e) => handleMusicInstrumental(e.target.value)}
                                        disabled={!!(vocalSubject || danceSubject)}
                                    >
                                        <option value="">Select instrument</option>
                                        {INSTRUMENT_OPTIONS.map((o) => (
                                            <option key={o.value} value={o.value}>
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            <div className={styles.field} style={{ marginBottom: 0 }}>
                                <label>Vocal</label>
                                    <select
                                        className={styles.selectFull}
                                        value={vocalSubject}
                                        onChange={(e) => handleMusicVocal(e.target.value)}
                                        disabled={!!(instrumentalSubject || danceSubject)}
                                    >
                                        <option value="">Select vocal style</option>
                                        {VOCAL_OPTIONS.map((o) => (
                                            <option key={o.value} value={o.value}>
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            <div className={styles.field} style={{ marginBottom: 0 }}>
                                <label>Dance</label>
                                    <select
                                        className={styles.selectFull}
                                        value={danceSubject}
                                        onChange={(e) => handleMusicDance(e.target.value)}
                                        disabled={!!(instrumentalSubject || vocalSubject)}
                                    >
                                        <option value="">Select dance style</option>
                                        {DANCE_OPTIONS.map((o) => (
                                            <option key={o.value} value={o.value}>
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            <div className={styles.field} style={{ marginBottom: 0 }}>
                                <label>Exam</label>
                                <select value={examType} onChange={(e) => setExamType(e.target.value)} required>
                                    <option value="">Select exam</option>
                                    {EXAM_TYPE_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.sectionTitle}>Session</div>
                            <div className={styles.field}>
                                <select value={sessionLabel} onChange={(e) => setSessionLabel(e.target.value)} required>
                                    <option value="">Select session</option>
                                    {SESSION_LABEL_OPTIONS.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button type="submit" className={styles.submitBtn} style={{ marginTop: 0, padding: '10px 14px', fontSize: '14px' }} disabled={busy}>
                                {busy ? 'Loading…' : 'Load Students'}
                            </button>
                        </form>
                    </div>

                {step === 'entry' && sheetId != null ? (
                    <div className={`${styles.card} ${styles.studentsCard}`}>
                        <p className={styles.metaLine}>
                            Branch: <strong>{branch}</strong> · Session: <strong>{sessionLabel}</strong> · Diploma:{' '}
                            <strong>{diplomaYear}</strong> · Status: <strong>{sheetStatus}</strong>
                        </p>
                        <div className={styles.toolbar}>
                            <button type="button" className={styles.secondaryBtn} onClick={backToCriteria}>
                                New list
                            </button>
                            <button type="button" className={styles.secondaryBtn} onClick={handleLogout}>
                                Sign out
                            </button>
                        </div>

                        <div className={styles.tableWrap}>
                            <table className={styles.marksTable}>
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Form No</th>
                                        <th>Seat No</th>
                                        <th>Name</th>
                                        <th>{marksHeader}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map((s, i) => (
                                        <tr key={s.admissionId} className={!s.examSubmitted ? styles.disabledStudent : ''}>
                                            <td>{i + 1}</td>
                                            <td>{s.formNo || '—'}</td>
                                            <td>{s.seatNo || '—'}</td>
                                            <td>
                                                {s.fullName}
                                                {!s.examSubmitted && <div className={styles.smallNote}>Exam form not submitted</div>}
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={maxMark}
                                                    step="0.01"
                                                    className={styles.markInput}
                                                    disabled={sheetStatus !== 'draft' || !s.examSubmitted}
                                                    value={markInputs[s.admissionId] ?? ''}
                                                    onChange={(e) =>
                                                        setMarkInputs((prev) => ({
                                                            ...prev,
                                                            [s.admissionId]: e.target.value,
                                                        }))
                                                    }
                                                    aria-label={`Marks for ${s.fullName}`}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className={styles.hint}>
                            ISE I and ISE II: marks out of 25. ESE: marks out of 50. Save often while in draft.
                        </p>
                        <p className={styles.hint}>Students without submitted exam form are shown but disabled for marks entry.</p>

                        <div className={styles.toolbar}>
                            <button
                                type="button"
                                className={styles.secondaryBtn}
                                onClick={handleSaveMarks}
                                disabled={busy || sheetStatus !== 'draft'}
                            >
                                Save marks
                            </button>
                            <button
                                type="button"
                                className={styles.submitBtn}
                                style={{ width: 'auto', marginTop: 0 }}
                                onClick={handleLock}
                                disabled={busy || sheetStatus !== 'draft' || students.length === 0}
                            >
                                Lock marks
                            </button>
                            <button
                                type="button"
                                className={styles.submitBtn}
                                style={{ width: 'auto', marginTop: 0, background: '#065f46' }}
                                onClick={handleSubmitFinal}
                                disabled={busy || sheetStatus !== 'locked'}
                            >
                                Submit
                            </button>
                            <button
                                type="button"
                                className={styles.secondaryBtn}
                                onClick={handleDownloadPdf}
                                disabled={sheetStatus !== 'submitted'}
                            >
                                Download PDF
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className={styles.card}>
                        <h3 style={{ marginTop: 0, color: '#0047AB' }}>Student List</h3>
                        <p className={styles.subtitle}>Select criteria on the left and click <strong>Load students</strong> to view and enter marks.</p>
                    </div>
                )}
                    </div>
                )}
            </div>
                    )}
                </main>
                <footer style={{ textAlign: 'center', padding: '1rem', fontSize: '0.85rem', color: '#6b7280', borderTop: '1px solid #e5e7eb', background: '#ffffff' }}>
                    Powered by CloudQuantix Technologies
                </footer>
            </div>
        </div>
    )
}
