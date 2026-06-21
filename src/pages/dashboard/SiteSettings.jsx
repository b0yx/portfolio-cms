import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Save, Loader2 } from 'lucide-react'

export default function SiteSettings() {
  const [form, setForm] = useState({
    full_name: '', job_title: '', short_headline: '', about_text: '',
    profile_photo: '', seo_title: '', seo_description: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.from('site_settings').select('*').limit(1).then(({ data }) => {
      if (data && data.length > 0) {
        const row = data[0]
        setForm({
          full_name: row.full_name || '',
          job_title: row.job_title || '',
          short_headline: row.short_headline || '',
          about_text: row.about_text || '',
          profile_photo: row.profile_photo || '',
          seo_title: row.seo_title || '',
          seo_description: row.seo_description || '',
        })
      }
      setLoading(false)
    })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const { data } = await supabase.from('site_settings').select('id').limit(1)
    if (data && data.length > 0) {
      await supabase.from('site_settings').update(form).eq('id', data[0].id)
    } else {
      await supabase.from('site_settings').insert(form)
    }

    setSaving(false)
    setMessage('Settings saved successfully.')
    setTimeout(() => setMessage(''), 3000)
  }

  const handleChange = (key, value) => setForm({ ...form, [key]: value })

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="section-heading">Site Settings</h1>
        <p className="section-subheading">Manage your portfolio's appearance and SEO.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={32} className="animate-spin text-primary-600" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {message && (
            <div className="rounded-lg bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800 p-3 text-sm text-accent-700 dark:text-accent-300">
              {message}
            </div>
          )}

          <div className="card space-y-5">
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Profile</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <input className="input" value={form.full_name} onChange={e => handleChange('full_name', e.target.value)} placeholder="Khalid Al-Absi" />
              </div>
              <div>
                <label className="label">Job Title</label>
                <input className="input" value={form.job_title} onChange={e => handleChange('job_title', e.target.value)} placeholder="Senior Software Engineer" />
              </div>
            </div>

            <div>
              <label className="label">Short Headline</label>
              <input className="input" value={form.short_headline} onChange={e => handleChange('short_headline', e.target.value)} placeholder="Building beautiful digital experiences" />
            </div>

            <div>
              <label className="label">About Text</label>
              <textarea className="textarea" rows={5} value={form.about_text} onChange={e => handleChange('about_text', e.target.value)} placeholder="Tell your story..." />
            </div>

            <div>
              <label className="label">Profile Photo URL</label>
              <input className="input" value={form.profile_photo} onChange={e => handleChange('profile_photo', e.target.value)} placeholder="https://..." />
              {form.profile_photo && (
                <img src={form.profile_photo} alt="Preview" className="mt-2 h-20 w-20 rounded-full object-cover border border-surface-200 dark:border-surface-700" />
              )}
            </div>
          </div>

          <div className="card space-y-5">
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">SEO</h2>

            <div>
              <label className="label">SEO Title</label>
              <input className="input" value={form.seo_title} onChange={e => handleChange('seo_title', e.target.value)} placeholder="Khalid Al-Absi - Portfolio" />
            </div>

            <div>
              <label className="label">SEO Description</label>
              <textarea className="textarea" rows={3} value={form.seo_description} onChange={e => handleChange('seo_description', e.target.value)} placeholder="A brief description for search engines..." />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
