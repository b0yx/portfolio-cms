import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import {
  Plus, Edit3, Trash2, Star, Eye, Clock, ArrowUpDown, Search
} from 'lucide-react'

export default function ManageProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)
  const [search, setSearch] = useState('')

  const fetchProjects = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })
    setProjects(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchProjects() }, [])

  const toggleFeatured = async (id, current) => {
    await supabase.from('projects').update({ is_featured: !current }).eq('id', id)
    fetchProjects()
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeleting(id)
    await supabase.from('projects').delete().eq('id', id)
    setDeleting(null)
    fetchProjects()
  }

  const filtered = projects.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  )

  const statusBadge = (p) => {
    if (p.is_published) return <span className="badge-green flex items-center gap-1 w-fit"><Eye size={12} /> Published</span>
    return <span className="badge-yellow flex items-center gap-1 w-fit"><Clock size={12} /> Draft</span>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-heading">Projects</h1>
          <p className="section-subheading">Manage your portfolio projects.</p>
        </div>
        <Link to="/admin/projects/new" className="btn-primary">
          <Plus size={16} /> New Project
        </Link>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
        <input
          className="input pl-10 max-w-xs"
          placeholder="Search projects..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse flex items-center gap-4">
              <div className="h-10 w-10 bg-surface-200 dark:bg-surface-700 rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-1/3" />
                <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/5" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Search size={40} /></div>
            <p className="empty-state-title">No projects found</p>
            <p className="empty-state-text">{search ? 'Try a different search term.' : 'Get started by creating your first project.'}</p>
          </div>
        </div>
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-800">
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Title</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Status</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Featured</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">
                    <span className="flex items-center gap-1"><ArrowUpDown size={12} /> Order</span>
                  </th>
                  <th className="text-right text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                {filtered.map(project => (
                  <tr key={project.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {project.cover_image ? (
                          <img src={project.cover_image} alt="" className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center flex-shrink-0">
                            <Eye size={16} className="text-surface-400" />
                          </div>
                        )}
                        <div>
                          <Link to={`/admin/projects/${project.id}/edit`} className="text-sm font-medium text-surface-900 dark:text-surface-50 hover:text-primary-600">
                            {project.title}
                          </Link>
                          <p className="text-xs text-surface-500">{project.category || 'Uncategorized'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{statusBadge(project)}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleFeatured(project.id, project.is_featured)}
                        className={`p-1 rounded-lg transition-colors ${
                          project.is_featured
                            ? 'text-yellow-500 hover:text-yellow-600'
                            : 'text-surface-300 dark:text-surface-600 hover:text-yellow-500'
                        }`}
                      >
                        <Star size={16} fill={project.is_featured ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-600 dark:text-surface-400">{project.display_order ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/projects/${project.id}/edit`}
                          className="btn-ghost btn-sm"
                        >
                          <Edit3 size={14} />
                        </Link>
                        <button
                          onClick={() => handleDelete(project.id, project.title)}
                          disabled={deleting === project.id}
                          className="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          {deleting === project.id ? (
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
