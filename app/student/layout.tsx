'use client'

import { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import StudentSidebar from './dashboard/StudentSidebar'
import styles from './dashboard/StudentLayout.module.css'

export default function StudentRootLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const isLoginPage = pathname === '/student/login'

    // If it's the login page, render without sidebar
    if (isLoginPage) {
        return <>{children}</>
    }

    // For all other student pages, render with sidebar
    return (
        <div className={styles.layout}>
            <StudentSidebar />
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
                        onClick={() => window.dispatchEvent(new CustomEvent('toggle-student-drawer'))}
                        aria-label="Open menu"
                    >
                        ☰
                    </button>
                </div>
                {children}
            </div>
        </div>
    )
}
