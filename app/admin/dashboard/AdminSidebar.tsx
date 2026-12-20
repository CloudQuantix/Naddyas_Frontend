'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useSidebar } from './SidebarContext'
import styles from './AdminSidebar.module.css'

export default function AdminSidebar() {
    const router = useRouter()
    const pathname = usePathname()
    const { isCollapsed, setIsCollapsed } = useSidebar()
    const [isMenuOpen, setIsMenuOpen] = useState(!isCollapsed)
    const [role, setRole] = useState<'root' | 'branch' | 'head' | null>(null)

    useEffect(() => {
        const checkRole = () => {
            const adminRole = localStorage.getItem('adminRole')
            const isRootAdminLoggedIn = localStorage.getItem('isRootAdmin')
            const isHeadAdminLoggedIn = localStorage.getItem('isHeadAdminLoggedIn')
            const isBranchAdminLoggedIn = localStorage.getItem('isBranchAdmin')

            if ((adminRole || '').toLowerCase() === 'root' || isRootAdminLoggedIn === 'true') {
                setRole('root')
            } else if (isHeadAdminLoggedIn === 'true') {
                setRole('head')
            } else if (isBranchAdminLoggedIn === 'true') {
                setRole('branch')
            }
        }
        checkRole()
    }, [])

    useEffect(() => {
        setIsMenuOpen(!isCollapsed)
    }, [isCollapsed, setIsCollapsed])

    const handleToggle = () => {
        const newState = !isMenuOpen
        setIsMenuOpen(newState)
        setIsCollapsed(!newState)
    }

    const handleLogout = () => {
        localStorage.removeItem('isAdminLoggedIn')
        localStorage.removeItem('isHeadAdminLoggedIn')
        localStorage.removeItem('isBranchAdmin')
        localStorage.removeItem('isRootAdmin')
        localStorage.removeItem('adminRole')
        localStorage.removeItem('adminId')
        localStorage.removeItem('adminUsername')
        localStorage.removeItem('adminBranch')
        localStorage.removeItem('rootAdminUsername')
        localStorage.removeItem('loggedInBranchId')
        router.push('/admin/login')
    }

    // Removed unused menuItems array - navigation items are now hardcoded in JSX

    const isActive = (path: string) => pathname === path

    return (
        <div className={`${styles.sidebar} ${!isMenuOpen ? styles.collapsed : ''}`}>
            <div
                style={{
                    padding: '16px 14px 12px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    textAlign: 'center',
                }}
            >
                <img
                    src="/images/swargumphan-logo.png"
                    alt="Swargumphan Sangeet Vidyalaya"
                    style={{ height: '48px', width: 'auto', objectFit: 'contain', background: '#ffffff', borderRadius: '8px', padding: '4px' }}
                />
                <button
                    type="button"
                    className={styles.mobileCloseButton}
                    aria-label="Close admin navigation"
                    onClick={() => setIsCollapsed(true)}
                >
                    ×
                </button>
                {isMenuOpen && (
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.25 }}>
                        Swargumphan Sangeet Vidyalaya
                    </span>
                )}
            </div>

            <nav className={styles.nav}>
                <ul className={styles.navList}>
                    <li>
                        <a
                            href="/admin/dashboard"
                            className={`${styles.navItem} ${isActive('/admin/dashboard') ? styles.active : ''}`}
                        >
                            <span className={styles.navIcon}></span>
                            {isMenuOpen && <span>Dashboard</span>}
                        </a>
                    </li>
                    {(role === 'root' || role === 'branch') && (
                        <>
                            <li>
                                <a
                                    href="/admin/students"
                                    className={`${styles.navItem} ${isActive('/admin/students') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Student Records</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/promote"
                                    className={`${styles.navItem} ${isActive('/admin/promote') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Promote Students</span>}
                                </a>
                            </li>
                        </>
                    )}
                    {role === 'branch' && (
                        <li>
                            <a
                                href="/admin/invoices"
                                className={`${styles.navItem} ${isActive('/admin/invoices') ? styles.active : ''}`}
                            >
                                <span className={styles.navIcon}></span>
                                {isMenuOpen && <span>Invoices</span>}
                            </a>
                        </li>
                    )}
                    {(role === 'root' || role === 'branch' || role === 'head') && (
                        <>
                            <li>
                                <a
                                    href="/admin/branches"
                                    className={`${styles.navItem} ${isActive('/admin/branches') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Branches</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/branch-managers"
                                    className={`${styles.navItem} ${isActive('/admin/branch-managers') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Branch Managers</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/donation-records"
                                    className={`${styles.navItem} ${isActive('/admin/donation-records') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Donation Records</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/expenses"
                                    className={`${styles.navItem} ${isActive('/admin/expenses') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Expenses</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/invoices"
                                    className={`${styles.navItem} ${isActive('/admin/invoices') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Invoices</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/letterhead/draft"
                                    className={`${styles.navItem} ${isActive('/admin/letterhead/draft') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Letter Head Draft</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/performance-slider"
                                    className={`${styles.navItem} ${isActive('/admin/performance-slider') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>Performance Slider</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/reels"
                                    className={`${styles.navItem} ${isActive('/admin/reels') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}>▶️</span>
                                    {isMenuOpen && <span>YouTube Videos</span>}
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/admin/about"
                                    className={`${styles.navItem} ${isActive('/admin/about') ? styles.active : ''}`}
                                >
                                    <span className={styles.navIcon}></span>
                                    {isMenuOpen && <span>About</span>}
                                </a>
                            </li>
                        </>
                    )}
                </ul>
            </nav>

            <div className={styles.sidebarFooter}>
                <div className={styles.profileCard}>
                    <span className={styles.profileAvatar}>A</span>
                    {isMenuOpen && <span className={styles.profileText}><strong>Admin</strong><small>Administrator</small></span>}
                    {isMenuOpen && <span className={styles.profileChevron}>⌄</span>}
                </div>
                <button onClick={handleLogout} className={styles.logoutBtn}>
                    {isMenuOpen ? 'Logout' : '🚪'}
                </button>
            </div>
        </div>
    )
}

