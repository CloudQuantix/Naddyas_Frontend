'use client'

import { ReactNode, useEffect, useState } from 'react'
import BranchManagerSidebar from './BranchManagerSidebar'
import { SidebarProvider, useSidebar } from '@/app/admin/dashboard/SidebarContext'
import styles from './BranchManagerLayout.module.css'

interface BranchManagerLayoutProps {
    children: ReactNode
    title?: string
    headerActions?: ReactNode
}

function BranchManagerLayoutContent({ children, title = 'Dashboard', headerActions }: BranchManagerLayoutProps) {
    const { isCollapsed, setIsCollapsed } = useSidebar()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    useEffect(() => {
        if (window.matchMedia('(max-width: 768px)').matches) {
            setIsCollapsed(true)
            setIsMobileMenuOpen(false)
        }
    }, [setIsCollapsed])

    useEffect(() => {
        if (isCollapsed) setIsMobileMenuOpen(false)
    }, [isCollapsed])

    return (
        <div className={styles.layout}>
            <BranchManagerSidebar />
            <div className={`${styles.mainContent} ${isCollapsed ? styles.sidebarCollapsed : ''}`}>
                <header className={styles.header}>
                    <div className={styles.headerLeft}>
                        <button
                            type="button"
                            className={styles.mobileMenuButton}
                            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={isMobileMenuOpen}
                            onClick={() => {
                                const nextOpen = !isMobileMenuOpen
                                setIsMobileMenuOpen(nextOpen)
                                setIsCollapsed(!nextOpen)
                            }}
                        >
                            {isMobileMenuOpen ? '×' : '☰'}
                        </button>
                        <h1 className={styles.headerTitle}>{title}</h1>
                    </div>
                    <div className={styles.headerRight}>
                        {headerActions}
                    </div>
                </header>
                {isMobileMenuOpen && (
                    <button
                        type="button"
                        className={styles.mobileBackdrop}
                        aria-label="Close navigation menu"
                        onClick={() => {
                            setIsMobileMenuOpen(false)
                            setIsCollapsed(true)
                        }}
                    />
                )}
                <div className={styles.contentArea}>
                    {children}
                </div>
                <footer className={styles.footer}>Swargumphan Branch Portal <span>•</span> Branch Manager Workspace</footer>
            </div>
        </div>
    )
}

export default function BranchManagerLayout(props: BranchManagerLayoutProps) {
    return (
        <SidebarProvider>
            <BranchManagerLayoutContent {...props} />
        </SidebarProvider>
    )
}
