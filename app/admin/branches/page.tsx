'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '../dashboard/AdminLayout'
import layoutStyles from '../dashboard/AdminLayout.module.css'

interface BranchItem {
  id: string
  name: string
  code: string
}

const DEFAULT_BRANCHES: BranchItem[] = [
  { id: '1', name: 'Karmaveer Nagar Society', code: 'S-KR' },
  { id: '2', name: 'Godoli, Satara', code: 'S-GO' },
  { id: '3', name: 'Krantismruti, Satara', code: 'S-KS' },
  { id: '4', name: 'Karad', code: 'K-VA' },
]

export default function AdminBranchesPage() {
  const router = useRouter()
  const [branches, setBranches] = useState<BranchItem[]>(DEFAULT_BRANCHES)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const adminRole = localStorage.getItem('adminRole')
    const isRoot = localStorage.getItem('isRootAdmin') === 'true'
    if (!adminRole && !isRoot) {
      router.push('/admin/login')
      return
    }
    const loadBranches = async () => {
      try {
        const res = await fetch('/api/branches', { cache: 'no-store' })
        const json = await res.json()
        if (json.success && Array.isArray(json.data)) {
          setBranches(json.data)
          localStorage.setItem('customBranches', JSON.stringify(json.data))
        }
      } catch {
        // keep fallback
      }
    }
    loadBranches()
  }, [router])

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !code.trim()) return
    setMessage(null)
    try {
      const res = await fetch('/api/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), code: code.trim().toUpperCase() }),
      })
      const json = await res.json()
      if (json.success && json.data) {
        const next = [...branches, json.data]
        setBranches(next)
        localStorage.setItem('customBranches', JSON.stringify(next))
        setName('')
        setCode('')
        setMessage('Branch created and saved to database.')
      } else {
        setMessage(json.error || 'Failed to create branch.')
      }
    } catch {
      setMessage('Network error while creating branch.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/branches/${encodeURIComponent(id)}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        const next = branches.filter((b) => String(b.id) !== String(id))
        setBranches(next)
        localStorage.setItem('customBranches', JSON.stringify(next))
        setMessage('Branch removed.')
      } else {
        setMessage(json.error || 'Failed to delete branch.')
      }
    } catch {
      setMessage('Failed to delete branch.')
    }
  }

  return (
    <AdminLayout title="Branches">
      <div className={layoutStyles.sectionCard} style={{ marginBottom: '24px' }}>
        <div className={layoutStyles.sectionHeader}>
          <h2>Create Branch</h2>
          <p>Add a new institute branch</p>
        </div>
        <div className={layoutStyles.sectionBody}>
          <form onSubmit={handleAddBranch} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: '1', minWidth: '220px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '14px' }}>
                Branch Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Pune Branch"
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ width: '180px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '14px' }}>
                Branch Code *
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., P-PU"
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box' }}
              />
            </div>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                borderRadius: '6px',
                border: 'none',
                background: '#0284c7',
                color: '#ffffff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              + Create Branch
            </button>
          </form>
          {message && (
            <p style={{ marginTop: '12px', color: '#0369a1', fontWeight: 600, fontSize: '14px' }}>
              {message}
            </p>
          )}
        </div>
      </div>

      <div className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionHeader}>
          <h2>All Branches ({branches.length})</h2>
        </div>
        <div className={layoutStyles.sectionBody}>
          <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', background: '#ffffff' }}>
              <thead>
                <tr style={{ background: '#e0f2fe', color: '#0c4a6e', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>Branch Name</th>
                  <th style={{ padding: '12px 14px' }}>Code</th>
                  <th style={{ padding: '12px 14px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((b) => (
                  <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{b.name}</td>
                    <td style={{ padding: '12px 14px', fontFamily: 'monospace' }}>{b.code}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#0369a1',
                          color: '#ffffff',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

