'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import styles from './NotificationsSection.module.css'

interface NotificationItem {
  title: string
  date: string
  description: string
}

interface ExamInfoItem {
  id: number
  title: string
  content: string
  examDate: string | null
  updatedAt: string | null
}

const eventNotifications: NotificationItem[] = []

const formatDate = (d: string | null) => {
  if (!d) return null
  try {
    const date = new Date(d)
    return isNaN(date.getTime())
      ? d
      : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return d
  }
}

export default function NotificationsSection() {
  const [examNotices, setExamNotices] = useState<ExamInfoItem[]>([])
  const [loadingExams, setLoadingExams] = useState(true)

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await fetch('/api/examination', { cache: 'no-store' })
        const json = await res.json()
        if (json.success && Array.isArray(json.items)) {
          setExamNotices(json.items)
        }
      } catch {
        // Keep empty state on error
      } finally {
        setLoadingExams(false)
      }
    }
    fetchExams()
  }, [])

  return (
    <section id="notifications" className={styles.notificationsSection} aria-label="Event and Exam Notifications">
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Left Side: Event Notification */}
          <div id="events" className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.headerTitleGroup}>
                <h2 className={styles.cardTitle}>Event Notification</h2>
              </div>
              <span className={styles.badge}>Events</span>
            </div>
            <div className={styles.cardBody}>
              {eventNotifications.length > 0 ? (
                <ul className={styles.notificationList}>
                  {eventNotifications.map((item, idx) => (
                    <li key={idx} className={styles.notificationItem}>
                      <div className={styles.itemTop}>
                        <span className={styles.itemTitle}>{item.title}</span>
                        <span className={styles.itemDate}>{item.date}</span>
                      </div>
                      <p className={styles.itemDesc}>{item.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.emptyState}>No event notifications at the moment.</p>
              )}
            </div>
            <div className={styles.cardFooter}>
              <Link href="/gallery" className={styles.actionLink}>
                View Past Events &rarr;
              </Link>
            </div>
          </div>

          {/* Right Side: Exam Notice */}
          <div id="exams" className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.headerTitleGroup}>
                <h2 className={styles.cardTitle}>Exam Notice</h2>
              </div>
              <span className={styles.badge}>Exams</span>
            </div>
            <div className={styles.cardBody}>
              {loadingExams ? (
                <p className={styles.emptyState}>Loading exam notices...</p>
              ) : examNotices.length > 0 ? (
                <ul className={styles.notificationList}>
                  {examNotices.map((item) => (
                    <li key={item.id} className={styles.notificationItem}>
                      <div className={styles.itemTop}>
                        <span className={styles.itemTitle}>{item.title}</span>
                        {item.examDate && (
                          <span className={styles.itemDate}>
                            Exam Date: {formatDate(item.examDate)}
                          </span>
                        )}
                      </div>
                      <p className={styles.itemDesc}>{item.content}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.emptyState}>No exam notifications at the moment.</p>
              )}
            </div>
            <div className={styles.cardFooter}>
              <Link href="/examination" className={styles.actionLink}>
                Go to Examination &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
