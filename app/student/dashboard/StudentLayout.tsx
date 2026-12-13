'use client'

import { ReactNode, useState, useEffect } from 'react'
import StudentSidebar from './StudentSidebar'
import styles from './StudentLayout.module.css'

interface StudentLayoutProps {
    children: ReactNode
    title?: string
    headerActions?: ReactNode
}

export default function StudentLayout({ 
    children, 
    title = 'Dashboard', 
    headerActions
}: StudentLayoutProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    useEffect(() => {
        const handler = () => setMobileMenuOpen(prev => !prev)
        window.addEventListener('toggle-student-drawer', handler)
        return () => window.removeEventListener('toggle-student-drawer', handler)
    }, [])

    return (
        <div className={styles.layout}>
            {mobileMenuOpen && (
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        zIndex: 1000,
                    }}
                />
            )}
            <StudentSidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
            <div className={styles.mainContent}>
                <div
                    style={{
                        width: '100%',
                        background: '#1e3a8a',
                        borderBottom: '1px solid #1e40af',
                        padding: '10px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                            src="/images/swargumphan-logo.png"
                            alt="Swargumphan Sangeet Vidyalaya"
                            style={{ height: '38px', width: 'auto', objectFit: 'contain', background: '#ffffff', borderRadius: '6px', padding: '2px' }}
                        />
                        <span style={{ fontSize: '0.98rem', fontWeight: 700, color: '#ffffff' }}>
                            Swargumphan Sangeet Vidyalaya
                        </span>
                    </div>
                    <button
                        type="button"
                        className={styles.mobileDrawerBtn}
                        onClick={() => setMobileMenuOpen(true)}
                        aria-label="Open menu"
                    >
                        ☰
                    </button>
                </div>
                <header className={styles.header}>
                    <div className={styles.headerLeft}>
                        <h1 className={styles.headerTitle}>{title}</h1>
                    </div>
                    <div className={styles.headerRight}>
                        {headerActions}
                    </div>
                </header>
                <main className={styles.contentArea}>
                    {children}
                </main>
            </div>
        </div>
    )
}
