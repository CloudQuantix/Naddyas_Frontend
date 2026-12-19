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
    const { isCollapsed } = useSidebar()
    const [dateTime, setDateTime] = useState('')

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
                <header
                    style={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 999,
                        background: 'rgba(247, 250, 255, 0.96)',
                        borderBottom: '1px solid #e2eaf7',
                        padding: '12px 26px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box',
                    }}
                >
                    <div style={{ color: '#10234a' }}>
                        <h1 style={{ margin: 0, fontSize: '23px', fontWeight: 800, lineHeight: 1.15 }}>{title}</h1>
                        <p style={{ margin: '4px 0 0', color: '#536581', fontSize: '13px' }}>Welcome back. Here&apos;s what&apos;s happening at your institution.</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        {dateTime && (
                            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#405578' }}>
                                {dateTime}
                            </span>
                        )}
                        <span
                            style={{
                                fontSize: '0.9rem',
                                fontWeight: 700,
                                color: '#18396e',
                                background: '#e7efff',
                                padding: '6px 14px',
                                borderRadius: '999px',
                            }}
                        >
                            Admin
                        </span>
                        {headerActions}
                    </div>
                </header>
                <div className={styles.contentArea} style={{ paddingTop: '20px' }}>
                    {children}
                </div>
                <footer
                    style={{
                        textAlign: 'center',
                        padding: '16px 24px',
                        fontSize: '13.5px',
                        color: '#64748b',
                        borderTop: '1px solid #e2e8f0',
                        background: '#ffffff',
                        marginTop: 'auto',
                    }}
                >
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

