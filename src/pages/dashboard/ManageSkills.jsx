import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Plus, Edit3, Trash2, ArrowUpDown, X, Save } from 'lucide-react'

export default function ManageSkills() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', category: '', level: 3, icon: '', display_order: 0 })
  const [isAdding, setIsAdding] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    const { data } = await supabase.from('skills').select('*').order('display_order', { ascending: true })
    setSkills(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const resetForm = () => setForm({ name: '', category: '', level: 3, icon: '', display_order: 0 })

  const startAdd = () => {
    resetForm()
    setIsAdding(true)
    setEditing(null)
  }

  const startEdit = (skill) => {
    setForm({ name: skill.name, category: skill.category || '', level: skill.level ?? 3, icon: skill.icon || '', display_order: skill.display_order ?? 0 })
    setEditing(skill.id)
    setIsAdding(false)
  }

  const cancelForm = () => {
    setIsAdding(false)
    setEditing(null)
    resetForm()
  }

  const handleSave = async () => {
    if (!form.name.trim()) return
    if (editing) {
      await supabase.from('skills').update(form).eq('id', editing)
    } else {
      await supabase.from('skills').insert(form)
    }
    cancelForm()
    fetchData()
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete skill "${name}"?`)) return
    await supabase.from('skills').delete().eq('id', id)
    fetchData()
  }

  const categoryColors = {
    frontend: 'badge-blue',
    backend: 'badge-green',
    database: 'badge-yellow',
    devops: 'badge-red',
    design: 'badge-gray',
    Other: 'badge-gray',
    other: 'badge-gray',
  }

  const renderLevel = (level) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={`h-2 w-6 rounded-full ${i <= (level ?? 0) ? 'bg-primary-500' : 'bg-surface-200 dark:bg-surface-700'}`} />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-heading">Skills</h1>
          <p className="section-subheading">Manage your technical skills.</p>
        </div>
        <button onClick={startAdd} className="btn-primary">
          <Plus size={16} /> Add Skill
        </button>
      </div>

      {(isAdding || editing) && (
        <div className="card">
          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="React" />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="">Select</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="database">Database</option>
                <option value="devops">DevOps</option>
                <option value="design">Design</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Level (1-5)</label>
              <input type="number" min={1} max={5} className="input" value={form.level} onChange={e => setForm({ ...form, level: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Icon (emoji)</label>
              <input className="input" placeholder="⚛️" value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} />
            </div>
            <div>
              <label className="label">Order</label>
              <input type="number" className="input" value={form.display_order} onChange={e => setForm({ ...form, display_order: Number(e.target.value) })} />
            </div>
            <div className="flex gap-2">
              <button onClick={handleSave} className="btn-primary btn-sm">
                <Save size={14} /> Save
              </button>
              <button onClick={cancelForm} className="btn-ghost btn-sm">
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Edit3 size={40} /></div>
            <p className="empty-state-title">No skills added</p>
            <p className="empty-state-text">Add your first skill.</p>
          </div>
        </div>
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-800">
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Name</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Category</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Level</th>
                  <th className="text-left text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">
                    <span className="flex items-center gap-1"><ArrowUpDown size={12} /> Order</span>
                  </th>
                  <th className="text-right text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                {skills.map(skill => (
                  <tr key={skill.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-surface-900 dark:text-surface-50">{skill.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={categoryColors[skill.category] || 'badge-gray'}>{skill.category || 'Other'}</span>
                    </td>
                    <td className="px-6 py-4">{renderLevel(skill.level)}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-surface-600 dark:text-surface-400">{skill.display_order ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => startEdit(skill)} className="btn-ghost btn-sm">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => handleDelete(skill.id, skill.name)} className="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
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
