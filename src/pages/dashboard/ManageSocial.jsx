import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Save, Loader2, Link2 } from 'lucide-react'

export default function ManageSocial() {
  const [form, setForm] = useState({
    linkedin_url: '', github_url: '', email: '', whatsapp: '', website: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.from('social_links').select('*').limit(1).then(({ data }) => {
      if (data && data.length > 0) {
        const row = data[0]
        setForm({
          linkedin_url: row.linkedin_url || '',
          github_url: row.github_url || '',
          email: row.email || '',
          whatsapp: row.whatsapp || '',
          website: row.website || '',
        })
      }
      setLoading(false)
    })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const { data } = await supabase.from('social_links').select('id').limit(1)
    if (data && data.length > 0) {
      await supabase.from('social_links').update(form).eq('id', data[0].id)
    } else {
      await supabase.from('social_links').insert(form)
    }

    setSaving(false)
    setMessage('Social links updated successfully.')
    setTimeout(() => setMessage(''), 3000)
  }

  const fields = [
    { key: 'linkedin_url', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/...' },
    { key: 'github_url', label: 'GitHub URL', placeholder: 'https://github.com/...' },
    { key: 'email', label: 'Email', placeholder: 'hello@example.com', type: 'email' },
    { key: 'whatsapp', label: 'WhatsApp', placeholder: '+971501234567' },
    { key: 'website', label: 'Website', placeholder: 'https://...' },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="section-heading">Social Links</h1>
        <p className="section-subheading">Manage your social media and contact links.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={32} className="animate-spin text-primary-600" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card space-y-5">
          {message && (
            <div className="rounded-lg bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800 p-3 text-sm text-accent-700 dark:text-accent-300">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {fields.map(field => (
              <div key={field.key}>
                <label className="label">{field.label}</label>
                <input
                  type={field.type || 'url'}
                  className="input"
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                />
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save Social Links'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
