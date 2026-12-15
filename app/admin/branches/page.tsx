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
    try {
      const saved = localStorage.getItem('customBranches')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBranches(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [router])

  const saveBranches = (next: BranchItem[]) => {
    setBranches(next)
    localStorage.setItem('customBranches', JSON.stringify(next))
  }

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !code.trim()) return
    const next = [
      ...branches,
      { id: String(Date.now()), name: name.trim(), code: code.trim().toUpperCase() },
    ]
    saveBranches(next)
    setName('')
    setCode('')
    setMessage('Branch created successfully.')
  }

  const handleDelete = (id: string) => {
    const next = branches.filter((b) => b.id !== id)
    saveBranches(next)
    setMessage('Branch removed.')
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

