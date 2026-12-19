'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import styles from './StudentSidebar.module.css'

export default function StudentSidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [studentName, setStudentName] = useState('Student')
    const [internalMobileOpen, setInternalMobileOpen] = useState(false)
    const isDrawerOpen = mobileOpen || internalMobileOpen

    useEffect(() => {
        setStudentName(sessionStorage.getItem('studentName') || 'Student')
        const handler = () => setInternalMobileOpen(prev => !prev)
        window.addEventListener('toggle-student-drawer', handler)
        return () => window.removeEventListener('toggle-student-drawer', handler)
    }, [])
    const [examFormEnabled, setExamFormEnabled] = useState(false)
    const [resultEnabled, setResultEnabled] = useState(false)
    const pathname = usePathname()
    const router = useRouter()

    useEffect(() => {
        const fetchExamSettings = async () => {
            try {
                const res = await fetch('/api/examination', { cache: 'no-store' })
                const data = await res.json()
                if (data.success) {
                    setExamFormEnabled(Boolean(data.formEnabled))
                    setResultEnabled(Boolean(data.resultEnabled))
                }
            } catch {
                setExamFormEnabled(false)
                setResultEnabled(false)
            }
        }
        fetchExamSettings()
    }, [])

    const handleLogout = () => {
        sessionStorage.clear()
        router.push('/')
    }

    const baseMenuItems = [
        {
            name: 'Dashboard',
            icon: '◉',
            path: '/student/dashboard',
        },
        {
            name: 'Profile',
            icon: '☰',
            path: '/student/profile',
        },
        {
            name: 'Admission Form',
            icon: '',
            path: '/student/admission-form',
        },
    ]

    const examFormItem = {
        name: 'Exam Form',
        icon: '📝',
        path: '/student/exam-form',
    }
    const resultItem = {
        name: 'Result',
        icon: '📊',
        path: '/student/result',
    }

    const invoicesItem = {
        name: 'Invoices',
        icon: '⎙',
        path: '/student/invoices',
    }

    const examItems = [
        ...(examFormEnabled ? [examFormItem] : []),
        resultItem,
    ]
    const menuItems = [...baseMenuItems, ...examItems, invoicesItem]

    return (
        <>
            {internalMobileOpen && (
                <div
                    onClick={() => setInternalMobileOpen(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        zIndex: 1000,
                    }}
                />
            )}
            <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''} ${isDrawerOpen ? styles.sidebarOpen : ''}`}>
            <div className={styles.sidebarHeader}>
                <div className={styles.logo}>
                    <img src="/nad_dhyas.png" alt="Nad Dhyas Logo" className={styles.logoImage} style={{ borderRadius: '50%', objectFit: 'cover' }} />
                    {!isCollapsed && <span className={styles.logoText}>Student Portal</span>}
                </div>
            </div>

            <nav className={styles.nav}>
                {menuItems.map((item) => {
                    const isActive = pathname === item.path

                    return (
                        <Link
                            key={item.name}
                            href={item.path}
                            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                            title={isCollapsed ? item.name : ''}
                        >
                            <span className={styles.navIcon}>{item.icon}</span>
                            {!isCollapsed && <span className={styles.navText}>{item.name}</span>}
                        </Link>
                    )
                })}
            </nav>

            <div className={styles.sidebarFooter}>
                <div className={styles.studentIdentity}>
                    <span className={styles.studentAvatar}>{studentName.charAt(0).toUpperCase()}</span>
                    {!isCollapsed && <span className={styles.studentIdentityText}><strong>{studentName}</strong><small>Music learner</small></span>}
                </div>
                <button 
                    className={styles.logoutButton}
                    onClick={handleLogout}
                    title={isCollapsed ? 'Logout' : ''}
                >
                    <span className={styles.navIcon}>↪</span>
                    {!isCollapsed && <span className={styles.navText}>Logout</span>}
                </button>
            </div>
        </aside>
        </>
    )
}
