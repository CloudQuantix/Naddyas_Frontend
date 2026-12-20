'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import BranchManagerLayout from '../dashboard/BranchManagerLayout'
import styles from './FeeReport.module.css'

interface FeePayment {
    donationId: number
    admissionId?: number
    fullName: string
    branch: string
    formNo?: string | null
    amountPaid: number
    transactionId?: string | null
    paymentType?: string | null
    paidDate: string
}

const monthKeyFor = (value?: string | null) => {
    if (!value) return ''
    const match = /^(\d{4})-(\d{2})/.exec(value)
    if (match) return `${match[1]}-${match[2]}`
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '' : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const formatMonth = (key: string) => {
    const [year, month] = key.split('-').map(Number)
    return new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

const formatDate = (value?: string | null) => {
    if (!value) return '—'
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
    const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value)
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatMoney = (value: number) => `₹${(Number(value) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

export default function BranchManagerFeeReport() {
    const router = useRouter()
    const [branch, setBranch] = useState('')
    const [managerId, setManagerId] = useState('')
    const [managerName, setManagerName] = useState('Branch Manager')
    const [payments, setPayments] = useState<FeePayment[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const now = new Date()
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    })
    const [search, setSearch] = useState('')

    const fetchPayments = useCallback(async (id: string, managerBranch: string) => {
        setRefreshing(true)
        setError('')
        try {
            const response = await fetch('/api/admin/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                cache: 'no-store',
                body: JSON.stringify({
                    adminRole: 'BRANCH',
                    adminBranch: managerBranch,
                    adminId: id,
                    adminUsername: managerName,
                }),
            })
            const data = await response.json()
            if (!response.ok || !data.success || !Array.isArray(data.data)) {
                throw new Error(data.error || 'Could not load fee payments for this branch.')
            }
            const rows = data.data
                .filter((item: FeePayment) => !managerBranch || !item.branch || item.branch.toLowerCase() === managerBranch.toLowerCase())
                .map((item: FeePayment) => ({ ...item, amountPaid: Number(item.amountPaid) || 0 }))
            setPayments(rows)
        } catch (fetchError) {
            setError(fetchError instanceof Error ? fetchError.message : 'Could not load fee payments.')
            setPayments([])
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [managerName])

    useEffect(() => {
        const stored = localStorage.getItem('branchManager')
        if (!stored) {
            router.push('/branch-manager/login')
            return
        }
        try {
            const manager = JSON.parse(stored)
            const id = String(manager.id || '')
            const managerBranch = String(manager.branch || localStorage.getItem('branchManagerBranch') || '')
            setManagerId(id)
            setBranch(managerBranch)
            setManagerName(String(manager.name || localStorage.getItem('branchManagerName') || 'Branch Manager'))
            if (!id) throw new Error('Branch manager account ID is missing. Please sign in again.')
            void fetchPayments(id, managerBranch)
        } catch (parseError) {
            setError(parseError instanceof Error ? parseError.message : 'Could not read branch manager session.')
            setLoading(false)
        }
    }, [fetchPayments, router])

    const monthOptions = useMemo(() => Array.from(new Set(payments.map((payment) => monthKeyFor(payment.paidDate)).filter(Boolean))).sort().reverse(), [payments])
    const visiblePayments = useMemo(() => payments.filter((payment) => {
        if (selectedMonth !== 'all' && monthKeyFor(payment.paidDate) !== selectedMonth) return false
        const query = search.trim().toLowerCase()
        return !query || [payment.fullName, payment.formNo, payment.transactionId, payment.paymentType]
            .some((value) => String(value || '').toLowerCase().includes(query))
    }), [payments, selectedMonth, search])

    const totalReceived = visiblePayments.reduce((total, payment) => total + payment.amountPaid, 0)
    const studentCount = new Set(visiblePayments.map((payment) => payment.admissionId || payment.fullName.toLowerCase())).size
    const averagePayment = visiblePayments.length ? totalReceived / visiblePayments.length : 0
    const reportTitle = selectedMonth === 'all' ? 'All months' : formatMonth(selectedMonth)

    const downloadCsv = () => {
        const rows = [
            ['Date', 'Student', 'Form No', 'Payment Type', 'Transaction ID', 'Amount'],
            ...visiblePayments.map((payment) => [
                formatDate(payment.paidDate), payment.fullName, payment.formNo || '', payment.paymentType || '', payment.transactionId || '', payment.amountPaid.toFixed(2),
            ]),
        ]
        const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `branch-fees-${selectedMonth === 'all' ? 'all-months' : selectedMonth}.csv`
        link.click()
        URL.revokeObjectURL(url)
    }

    return (
        <BranchManagerLayout
            title="Monthly Fee Report"
            headerActions={<span className={styles.branchChip}>{branch || 'Your branch'}</span>}
        >
            <main className={styles.page}>
                <section className={styles.hero}>
                    <div className={styles.heroIcon} aria-hidden="true">₹</div>
                    <div>
                        <p className={styles.eyebrow}>BRANCH COLLECTIONS</p>
                        <h2>Fee received by month</h2>
                        <p>Review payments received from students in {branch || 'your branch'}.</p>
                    </div>
                    <button type="button" className={styles.refreshButton} onClick={() => managerId && void fetchPayments(managerId, branch)} disabled={refreshing}>
                        {refreshing ? 'Refreshing…' : '↻ Refresh'}
                    </button>
                </section>

                <section className={styles.filterBar} aria-label="Fee report filters">
                    <label className={styles.filterField}>
                        <span>Payment month</span>
                        <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>
                            <option value="all">All months</option>
                            {monthOptions.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}
                        </select>
                    </label>
                    <label className={`${styles.filterField} ${styles.searchField}`}>
                        <span>Find a student or payment</span>
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, form no. or transaction ID" />
                    </label>
                    <button type="button" className={styles.exportButton} onClick={downloadCsv} disabled={!visiblePayments.length}>↓ Export CSV</button>
                </section>

                {error && <div className={styles.errorBox} role="alert">{error}</div>}

                <section className={styles.metrics} aria-label={`${reportTitle} payment summary`}>
                    <article className={`${styles.metricCard} ${styles.metricPrimary}`}>
                        <span className={styles.metricIcon}>₹</span>
                        <div><p>Total received</p><strong>{formatMoney(totalReceived)}</strong><small>{reportTitle}</small></div>
                    </article>
                    <article className={styles.metricCard}>
                        <span className={styles.metricIcon}>↗</span>
                        <div><p>Payments received</p><strong>{visiblePayments.length}</strong><small>Recorded transactions</small></div>
                    </article>
                    <article className={styles.metricCard}>
                        <span className={styles.metricIcon}>♬</span>
                        <div><p>Students paid</p><strong>{studentCount}</strong><small>Unique students</small></div>
                    </article>
                    <article className={styles.metricCard}>
                        <span className={styles.metricIcon}>◉</span>
                        <div><p>Average payment</p><strong>{formatMoney(averagePayment)}</strong><small>Per transaction</small></div>
                    </article>
                </section>

                <section className={styles.tableCard}>
                    <div className={styles.tableHeader}>
                        <div><h2>Students who paid</h2><p>{reportTitle} · {visiblePayments.length} payment{visiblePayments.length === 1 ? '' : 's'}</p></div>
                        <span className={styles.tableBranch}>{branch || 'Branch'}</span>
                    </div>
                    {loading ? (
                        <div className={styles.emptyState}><span className={styles.spinner} />Loading fee records…</div>
                    ) : visiblePayments.length === 0 ? (
                        <div className={styles.emptyState}><span className={styles.emptyIcon}>₹</span><strong>No payments found</strong><span>Choose another month or clear the search to view more records.</span></div>
                    ) : (
                        <div className={styles.tableScroller}>
                            <table className={styles.table}>
                                <thead><tr><th>Student</th><th>Form No.</th><th>Date received</th><th>Payment type</th><th>Transaction ID</th><th className={styles.amountColumn}>Amount</th></tr></thead>
                                <tbody>{visiblePayments.map((payment) => (
                                    <tr key={`${payment.donationId}-${payment.admissionId || payment.fullName}`}>
                                        <td><div className={styles.studentCell}><span className={styles.studentAvatar}>{(payment.fullName || 'S').trim().charAt(0).toUpperCase()}</span><strong>{payment.fullName || 'Student'}</strong></div></td>
                                        <td>{payment.formNo || '—'}</td>
                                        <td>{formatDate(payment.paidDate)}</td>
                                        <td><span className={styles.paymentType}>{payment.paymentType || 'Fee payment'}</span></td>
                                        <td className={styles.transaction}>{payment.transactionId || '—'}</td>
                                        <td className={styles.amountColumn}><strong>{formatMoney(payment.amountPaid)}</strong></td>
                                    </tr>
                                ))}</tbody>
                                <tfoot><tr><td colSpan={5}>Total received in this view</td><td className={styles.amountColumn}>{formatMoney(totalReceived)}</td></tr></tfoot>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </BranchManagerLayout>
    )
}
