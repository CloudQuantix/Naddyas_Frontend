'use client'

import { ReactNode } from 'react'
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

    return (
        <div className={styles.adminLayout}>
            <AdminSidebar />
            <div className={`${styles.mainContent} ${isCollapsed ? styles.sidebarCollapsed : ''}`}>
                <header
                    style={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 100,
                        width: '100%',
                        background: '#e0f2fe',
                        borderBottom: '1px solid #bae6fd',
                        padding: '10px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                            src="/images/swargumphan-logo.png"
                            alt="Swargumphan Sangeet Vidyalaya"
                            style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
                        />
                        <span
                            style={{
                                fontSize: '1.15rem',
                                fontWeight: 700,
                                color: '#0c4a6e',
                                letterSpacing: '-0.01em',
                            }}
                        >
                            Swargumphan Sangeet Vidyalaya
                        </span>
                    </div>
                    <span
                        style={{
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: '#0c4a6e',
                            background: '#bae6fd',
                            padding: '6px 14px',
                            borderRadius: '999px',
                        }}
                    >
                        Admin
                    </span>
                </header>
                <div className={styles.contentArea}>
                    {children}
                </div>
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

