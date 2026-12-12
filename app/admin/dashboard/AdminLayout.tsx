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
                        position: 'fixed',
                        top: 0,
                        right: 0,
                        left: isCollapsed ? '80px' : '260px',
                        zIndex: 999,
                        background: '#1e3a8a',
                        borderBottom: '1px solid #1e40af',
                        padding: '10px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        boxSizing: 'border-box',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        {dateTime && (
                            <span style={{ fontSize: '0.88rem', fontWeight: 500, color: '#e0f2fe' }}>
                                {dateTime}
                            </span>
                        )}
                        <span
                            style={{
                                fontSize: '0.9rem',
                                fontWeight: 700,
                                color: '#ffffff',
                                background: 'rgba(255, 255, 255, 0.15)',
                                padding: '6px 14px',
                                borderRadius: '999px',
                            }}
                        >
                            Admin
                        </span>
                    </div>
                </header>
                <div className={styles.contentArea} style={{ paddingTop: '64px' }}>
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

