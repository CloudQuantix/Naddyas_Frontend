'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import StudentSidebar from './dashboard/StudentSidebar'
import styles from './dashboard/StudentLayout.module.css'

export default function StudentRootLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const router = useRouter()
    const isLoginPage = pathname === '/student/login'
    const handleLogout = () => {
        sessionStorage.clear()
        router.push('/')
    }

    // If it's the login page, render without sidebar
    if (isLoginPage) {
        return <>{children}</>
    }

    // For all other student pages, render with sidebar
    return (
        <div className={styles.layout}>
            <StudentSidebar />
            <div className={styles.mainContent}>
                <header className={styles.portalTopbar}>
                    <div className={styles.portalBrand}>
                        <img src="/nad_dhyas.png" alt="Swargumphan Sangeet Vidyalaya" />
                        <span>Swargumphan Sangeet Vidyalaya</span>
                    </div>
                    <div className={styles.portalTitle}>Student Portal</div>
                    <div className={styles.portalTools}>
                        <span className={styles.notificationIcon} aria-label="Notifications">🔔</span>
                        <span className={styles.portalAvatar}>♪</span>
                    <button
                        type="button"
                        className={styles.mobileDrawerBtn}
                        onClick={() => window.dispatchEvent(new CustomEvent('toggle-student-drawer'))}
                        aria-label="Open menu"
                    >
                        ☰
                    </button>
                    </div>
                </header>
                {children}
                <nav className={styles.mobileBottomNav} aria-label="Student navigation">
                    <Link href="/student/dashboard" className={pathname === '/student/dashboard' ? styles.bottomNavActive : ''}><span>⌂</span>Home</Link>
                    <Link href="/student/profile" className={pathname === '/student/profile' ? styles.bottomNavActive : ''}><span>♙</span>Profile</Link>
                    <Link href="/student/result" className={pathname === '/student/result' ? styles.bottomNavActive : ''}><span>🏆</span>Result</Link>
                    <button type="button" onClick={handleLogout}><span>↪</span>Logout</button>
                </nav>
            </div>
        </div>
    )
}
