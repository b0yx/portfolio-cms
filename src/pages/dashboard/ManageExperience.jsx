import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Plus, Edit3, Trash2, ArrowUpDown } from 'lucide-react'

export default function ManageExperience() {
  const [experiences, setExperiences] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    const { data } = await supabase.from('experiences').select('*').order('display_order', { ascending: true })
    setExperiences(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleDelete = async (id, company) => {
    if (!window.confirm(`Delete experience at "${company}"?`)) return
    setDeleting(id)
    await supabase.from('experiences').delete().eq('id', id)
    setDeleting(null)
    fetchData()
  }

  const formatDate = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-heading">Experience</h1>
          <p className="section-subheading">Manage your work history.</p>
        </div>
        <Link to="/admin/experience/new" className="btn-primary">
          <Plus size={16} /> New Experience
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-1/3 mb-2" />
              <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : experiences.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Edit3 size={40} /></div>
            <p className="empty-state-title">No experience added</p>
            <p className="empty-state-text">Add your first work experience entry.</p>
          </div>
        </div>
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-800">
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Company</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Position</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Dates</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">
                    <span className="flex items-center gap-1"><ArrowUpDown size={12} /> Order</span>
                  </th>
                  <th className="text-right text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                {experiences.map(exp => (
                  <tr key={exp.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-surface-900 dark:text-surface-50">{exp.company}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-600 dark:text-surface-400">{exp.position}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-500">
                        {formatDate(exp.start_date)} — {exp.is_current ? 'Present' : formatDate(exp.end_date)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-600 dark:text-surface-400">{exp.display_order ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/admin/experience/${exp.id}/edit`} className="btn-ghost btn-sm">
                          <Edit3 size={14} />
                        </Link>
                        <button
                          onClick={() => handleDelete(exp.id, exp.company)}
                          disabled={deleting === exp.id}
                          className="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          {deleting === exp.id ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
                          ) : (
                            <Trash2 size={14} />
                          )}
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
