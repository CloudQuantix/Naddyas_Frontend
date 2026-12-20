'use client'

import { ReactNode, useState, useEffect } from 'react'
import AdminSidebar from './AdminSidebar'
import { SidebarProvider, useSidebar } from './SidebarContext'
import styles from './AdminLayout.module.css'

interface AdminLayoutProps {
    children: ReactNode
    title?: string
    headerActions?: ReactNode
}

function AdminLayoutContent({ children, title = 'Dashboard', headerActions }: AdminLayoutProps) {
    const { isCollapsed, setIsCollapsed } = useSidebar()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [dateTime, setDateTime] = useState('')

    useEffect(() => {
        if (window.matchMedia('(max-width: 768px)').matches) {
            setIsCollapsed(true)
            setIsMobileMenuOpen(false)
        }
    }, [setIsCollapsed])

    useEffect(() => {
        if (isCollapsed) setIsMobileMenuOpen(false)
    }, [isCollapsed])

    useEffect(() => {
        const update = () => {
            const now = new Date()
            setDateTime(
                now.toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                })
            )
        }
        update()
        const timer = setInterval(update, 1000)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className={styles.adminLayout}>
            <AdminSidebar />
            <div className={`${styles.mainContent} ${isCollapsed ? styles.sidebarCollapsed : ''}`}>
                <header className={styles.adminHeader}>
                    <div className={styles.headerTitleBlock}>
                        <button
                            type="button"
                            className={styles.mobileMenuButton}
                            aria-label={isMobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
                            aria-expanded={isMobileMenuOpen}
                            onClick={() => {
                                const nextOpen = !isMobileMenuOpen
                                setIsMobileMenuOpen(nextOpen)
                                setIsCollapsed(!nextOpen)
                            }}
                        >
                            <span></span><span></span><span></span>
                        </button>
                        <div>
                            <h1 className={styles.headerTitle}>{title}</h1>
                            <p className={styles.headerGreeting}>Welcome back. Here&apos;s what&apos;s happening at your institution.</p>
                        </div>
                    </div>
                    <div className={styles.headerRight}>
                        {dateTime && (
                            <span className={styles.headerDate}>
                                {dateTime}
                            </span>
                        )}
                        <span className={styles.adminBadge}>
                            Admin
                        </span>
                        {headerActions}
                    </div>
                </header>
                {isMobileMenuOpen && (
                    <button
                        type="button"
                        className={styles.mobileBackdrop}
                        aria-label="Close admin navigation"
                        onClick={() => {
                            setIsMobileMenuOpen(false)
                            setIsCollapsed(true)
                        }}
                    />
                )}
                <div className={styles.contentArea}>
                    {children}
                </div>
                <footer className={styles.footer}>
                    Powered by <strong>CloudQuantix Technologies</strong>
                </footer>
            </div>
        </div>
    )
}

export default function AdminLayout(props: AdminLayoutProps) {
    return (
        <SidebarProvider>
            <AdminLayoutContent {...props} />
        </SidebarProvider>
    )
}

