import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Plus, Edit3, Trash2, ExternalLink, X, Save, ArrowUpDown } from 'lucide-react'

export default function ManageCertifications() {
  const [certs, setCerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '', issuer: '', issue_date: '', credential_url: '', certificate_image: '', display_order: 0,
  })

  const fetchData = async () => {
    setLoading(true)
    const { data } = await supabase.from('certifications').select('*').order('display_order', { ascending: true })
    setCerts(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const resetForm = () => setForm({
    title: '', issuer: '', issue_date: '', credential_url: '', certificate_image: '', display_order: 0,
  })

  const openAdd = () => {
    resetForm()
    setEditing(null)
    setShowForm(true)
  }

  const openEdit = (cert) => {
    setForm({
      title: cert.title || '',
      issuer: cert.issuer || '',
      issue_date: cert.issue_date ? cert.issue_date.split('T')[0] : '',
      credential_url: cert.credential_url || '',
      certificate_image: cert.certificate_image || '',
      display_order: cert.display_order ?? 0,
    })
    setEditing(cert.id)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
    resetForm()
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.issuer.trim()) return
    if (editing) {
      await supabase.from('certifications').update(form).eq('id', editing)
    } else {
      await supabase.from('certifications').insert(form)
    }
    closeForm()
    fetchData()
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete certification "${title}"?`)) return
    await supabase.from('certifications').delete().eq('id', id)
    fetchData()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-heading">Certifications</h1>
          <p className="section-subheading">Manage your certifications and credentials.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Certification
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Title *</label>
              <input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="AWS Solutions Architect" />
            </div>
            <div>
              <label className="label">Issuer *</label>
              <input className="input" value={form.issuer} onChange={e => setForm({ ...form, issuer: e.target.value })} placeholder="Amazon Web Services" />
            </div>
            <div>
              <label className="label">Issue Date</label>
              <input type="date" className="input" value={form.issue_date} onChange={e => setForm({ ...form, issue_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Display Order</label>
              <input type="number" className="input" value={form.display_order} onChange={e => setForm({ ...form, display_order: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Credential URL</label>
              <input className="input" value={form.credential_url} onChange={e => setForm({ ...form, credential_url: e.target.value })} placeholder="https://credential.example.com" />
            </div>
            <div>
              <label className="label">Certificate Image URL</label>
              <input className="input" value={form.certificate_image} onChange={e => setForm({ ...form, certificate_image: e.target.value })} placeholder="https://..." />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <button onClick={handleSave} className="btn-primary btn-sm">
              <Save size={14} /> {editing ? 'Update' : 'Create'}
            </button>
            <button onClick={closeForm} className="btn-ghost btn-sm">
              <X size={14} /> Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-1/3 mb-2" />
              <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : certs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Edit3 size={40} /></div>
            <p className="empty-state-title">No certifications</p>
            <p className="empty-state-text">Add your first certification.</p>
          </div>
        </div>
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-800">
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Title</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Issuer</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Issue Date</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Credential</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">
                    <span className="flex items-center gap-1"><ArrowUpDown size={12} /> Order</span>
                  </th>
                  <th className="text-right text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                {certs.map(cert => (
                  <tr key={cert.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-surface-900 dark:text-surface-50">{cert.title}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-600 dark:text-surface-400">{cert.issuer}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-500">
                        {cert.issue_date ? new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {cert.credential_url ? (
                        <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:text-primary-500 flex items-center gap-1 w-fit">
                          View <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-sm text-surface-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-600 dark:text-surface-400">{cert.display_order ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(cert)} className="btn-ghost btn-sm">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => handleDelete(cert.id, cert.title)} className="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
