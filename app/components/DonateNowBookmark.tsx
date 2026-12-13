'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './DonateNowBookmark.module.css'

export default function RightSideBookmarks() {
  const pathname = usePathname()
  if (pathname?.startsWith('/examination') || pathname?.startsWith('/admin') || pathname?.startsWith('/student')) {
    return null
  }
  return (
    <div className={styles.bookmarkContainer}>
      <Link href="/register" className={`${styles.bookmark} ${styles.admissionBookmark}`}>
        Admission Now
      </Link>
      <Link href="/donation" className={`${styles.bookmark} ${styles.donateBookmark}`}>
        Donate Now
      </Link>
    </div>
  )
}
