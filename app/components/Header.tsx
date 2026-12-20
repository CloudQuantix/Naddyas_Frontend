'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import styles from './Header.module.css'

export default function Header({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname()
  const isExaminationSection = Boolean(pathname?.startsWith('/examination'))
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isCoursesOpen, setIsCoursesOpen] = useState(false)
  const [activeCourseTab, setActiveCourseTab] = useState<'instruments' | 'singing' | 'dancing'>('instruments')

  // Course categories matching exact user requirements:
  // Flute, Sitar, Sugam Sangeet, Bharatanatyam, Classical Vocal Music, Tabla, Sound Arrangement, Pakhawaj, Bhajan
  const courseMenuData = {
    instruments: [
      { name: 'Flute (Bansuri)', icon: '🪈', href: '/register' },
      { name: 'Sitar', icon: '🪕', href: '/register' },
      { name: 'Tabla', icon: '🥁', href: '/register' },
      { name: 'Pakhawaj', icon: '🪘', href: '/register' },
      { name: 'Sound Arrangement', icon: '🎛️', href: '/register' },
      { name: 'Harmonium', icon: '🪗', href: '/register' },
    ],
    singing: [
      { name: 'Classical Vocal Music', icon: '🎤', href: '/register' },
      { name: 'Sugam Sangeet', icon: '🎵', href: '/register' },
      { name: 'Bhajan & Devotional', icon: '🪔', href: '/register' },
    ],
    dancing: [
      { name: 'Bharatanatyam', icon: '🪷', href: '/register' },
      { name: 'Kathak Dance', icon: '💃', href: '/register' },
    ],
  }

  const [marksEntryEnabled, setMarksEntryEnabled] = useState(false)

  useEffect(() => {
    if (!isExaminationSection) return
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch('/api/examination', { cache: 'no-store' })
        const data = await res.json()
        if (!cancelled && data.success) {
          setMarksEntryEnabled(Boolean(data.marksEntryEnabled))
        }
      } catch {
        if (!cancelled) setMarksEntryEnabled(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [isExaminationSection])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest(`.${styles.coursesDropdownContainer}`)) {
        setIsCoursesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className={`${styles.header} ${transparent ? styles.transparent : ''}`}>
      <div className={styles.topBar}>
        <div className={`container ${styles.topBarContainer}`}>
          <div className={styles.topBarLeft}>
            <div className={styles.socialLinks}>
              <a href="#" aria-label="Facebook" className={styles.socialLink} title="Facebook" style={{ color: '#1877F2', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
                <span>Facebook</span>
              </a>
              <a href="#" aria-label="Instagram" className={styles.socialLink} title="Instagram" style={{ color: '#E4405F', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm9.15 1.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
                </svg>
                <span>Instagram</span>
              </a>
              <a href="https://www.youtube.com/@NnadDhyass" target="_blank" rel="noopener noreferrer" aria-label="Youtube" className={styles.socialLink} title="YouTube" style={{ color: '#FF0000', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span>YouTube</span>
              </a>
            </div>
          </div>
          <div className={styles.topBarRight}>
            <span className={styles.topBarText}>
              Nad Dhyas Foundation run by Swargumphan Music Institute
            </span>
          </div>
        </div>
      </div>
      <div className={styles.navbar}>
        <div className={`container ${styles.headerContainer}`}>
          <div className={styles.navRow}>
            {/* Logo */}
            <Link href="/" className={styles.logo}>
              <Image
                src="/Logo2.png"
                alt="Logo"
                width={50}
                height={50}
                className={styles.logoImage}
                priority
              />
              <div className={styles.logoTextWrapper}>
                <span className={styles.logoText}>Swargumphan</span>
                <span className={styles.logoSubtext}>Music Institute</span>
              </div>
            </Link>

            {/* Navigation Links */}
            <nav id="site-mobile-navigation" className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ''}`}>
              <button
                className={styles.closeButton}
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
              {isExaminationSection ? (
                <>
                  <Link href="/" className={styles.navLink} onClick={() => setIsMenuOpen(false)}>
                    Home
                  </Link>
                  <Link
                    href="/examination"
                    className={`${styles.navLink} ${pathname === '/examination' ? styles.examNavLinkActive : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Notice
                  </Link>
                  {marksEntryEnabled && (
                    <Link
                      href="/examination/marks-entry"
                      className={`${styles.navLink} ${pathname === '/examination/marks-entry' ? styles.examNavLinkActive : ''}`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Marks Entry
                    </Link>
                  )}
                  <Link
                    href="/examination/exam-admin"
                    className={`${styles.navLink} ${pathname?.startsWith('/examination/exam-admin') ? styles.examNavLinkActive : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Exam_Admin
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/" className={styles.navLink} onClick={() => setIsMenuOpen(false)}>Home</Link>
                  <Link href="/donation" className={styles.navLink} onClick={() => setIsMenuOpen(false)}>Donation</Link>
                  <Link href="/gallery" className={styles.navLink} onClick={() => setIsMenuOpen(false)}>Gallery</Link>

                  {/* Courses Mega Menu Trigger */}
                  <div className={styles.coursesDropdownContainer}>
                    <button
                      type="button"
                      className={`${styles.coursesTriggerBtn} ${isCoursesOpen ? styles.coursesTriggerActive : ''}`}
                      onClick={() => setIsCoursesOpen(!isCoursesOpen)}
                    >
                      <span>Courses</span>
                      <span className={`${styles.dropdownChevron} ${isCoursesOpen ? styles.chevronOpen : ''}`}>
                        ▾
                      </span>
                    </button>

                    {/* 2-Panel Mega Menu Modal */}
                    {isCoursesOpen && (
                      <div className={styles.megaMenuWrapper}>
                        {/* Left Tab Sidebar (4 Categories) */}
                        <div className={styles.megaSidebar}>
                          <button
                            type="button"
                            className={`${styles.tabBtn} ${activeCourseTab === 'instruments' ? styles.tabBtnActive : ''}`}
                            onMouseEnter={() => setActiveCourseTab('instruments')}
                            onClick={() => setActiveCourseTab('instruments')}
                          >
                            <span>Instruments</span>
                            <span className={styles.tabArrow}>›</span>
                          </button>
                          <button
                            type="button"
                            className={`${styles.tabBtn} ${activeCourseTab === 'singing' ? styles.tabBtnActive : ''}`}
                            onMouseEnter={() => setActiveCourseTab('singing')}
                            onClick={() => setActiveCourseTab('singing')}
                          >
                            <span>Singing</span>
                            <span className={styles.tabArrow}>›</span>
                          </button>
                          <button
                            type="button"
                            className={`${styles.tabBtn} ${activeCourseTab === 'dancing' ? styles.tabBtnActive : ''}`}
                            onMouseEnter={() => setActiveCourseTab('dancing')}
                            onClick={() => setActiveCourseTab('dancing')}
                          >
                            <span>Dancing</span>
                            <span className={styles.tabArrow}>›</span>
                          </button>
                        </div>

                        {/* Right Content Panel (2 columns of sub-courses) */}
                        <div className={styles.megaContent}>
                          <div className={styles.courseItemsGrid}>
                            {courseMenuData[activeCourseTab].map((item, idx) => (
                              <Link
                                key={idx}
                                href={item.href}
                                className={styles.courseMenuItem}
                                onClick={() => {
                                  setIsCoursesOpen(false)
                                  setIsMenuOpen(false)
                                }}
                              >
                                <span className={styles.itemName}>{item.name}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <Link href="/about" className={styles.navLink} onClick={() => setIsMenuOpen(false)}>About</Link>
                </>
              )}

              {/* Action buttons inside mobile drawer */}
              <div className={styles.actionButtonsMobile}>
                <Link href="/student/login" className={styles.loginBtn} onClick={() => setIsMenuOpen(false)}>Login</Link>
                <Link href="/register" className={styles.admissionBtn} onClick={() => setIsMenuOpen(false)}>Admission Now</Link>
              </div>
            </nav>

            {/* Action buttons on desktop (aligned right on same line) */}
            <div className={styles.actionButtonsDesktop}>
              <Link href="/student/login" className={styles.loginBtn}>Login</Link>
              <Link href="/register" className={styles.admissionBtn}>Admission Now</Link>
            </div>

            {/* Mobile menu hamburger toggle */}
            <button
              className={styles.menuToggle}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
              aria-controls="site-mobile-navigation"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>

          {isMenuOpen && (
            <div
              className={styles.backdrop}
              onClick={() => setIsMenuOpen(false)}
            ></div>
          )}
        </div>
      </div>
    </header>
  )
}

