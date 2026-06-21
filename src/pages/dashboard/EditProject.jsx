import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Save, ArrowLeft, Loader2 } from 'lucide-react'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  short_description: z.string().optional(),
  full_case_study: z.string().optional(),
  problem: z.string().optional(),
  solution: z.string().optional(),
  technologies: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(['planning', 'in_progress', 'completed', 'production']).optional(),
  github_url: z.string().optional(),
  live_url: z.string().optional(),
  is_published: z.boolean(),
  is_featured: z.boolean(),
  display_order: z.coerce.number().int().optional(),
  cover_image: z.string().optional(),
})

export default function EditProject() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = id === 'new'
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      slug: '',
      short_description: '',
      full_case_study: '',
      problem: '',
      solution: '',
      technologies: '',
      category: '',
      status: 'completed',
      github_url: '',
      live_url: '',
      is_published: false,
      is_featured: false,
      display_order: 0,
      cover_image: '',
    }
  })

  const title = watch('title')

  useEffect(() => {
    if (!isNew && id) {
      supabase.from('projects').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
          reset({
            ...data,
            technologies: data.technologies ? (Array.isArray(data.technologies) ? data.technologies.join(', ') : data.technologies) : '',
          })
        }
        setLoading(false)
      })
    }
  }, [id, isNew, reset])

  useEffect(() => {
    if (isNew && title) {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      setValue('slug', slug)
    }
  }, [title, isNew, setValue])

  const onSubmit = async (data) => {
    setSaving(true)
    setError('')
    const payload = {
      ...data,
      technologies: data.technologies ? data.technologies.split(',').map(t => t.trim()).filter(Boolean) : [],
    }

    let result
    if (isNew) {
      result = await supabase.from('projects').insert(payload)
    } else {
      result = await supabase.from('projects').update(payload).eq('id', id)
    }
    if (result.error) {
      setError(result.error.message)
      setSaving(false)
      return
    }
    setSaving(false)
    navigate('/admin/projects')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate('/admin/projects')} className="btn-ghost btn-sm mb-2">
            <ArrowLeft size={16} /> Back to Projects
          </button>
          <h1 className="section-heading">{isNew ? 'New Project' : 'Edit Project'}</h1>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Basic Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Title *</label>
              <input className={`input ${errors.title ? 'border-red-500' : ''}`} {...register('title')} />
              {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Slug *</label>
              <input className={`input ${errors.slug ? 'border-red-500' : ''}`} {...register('slug')} />
              {errors.slug && <p className="text-sm text-red-500 mt-1">{errors.slug.message}</p>}
            </div>
          </div>

          <div>
            <label className="label">Short Description</label>
            <textarea className="textarea" rows={3} {...register('short_description')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <input className="input" placeholder="e.g. Web App, Mobile, Design" {...register('category')} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="select" {...register('status')}>
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="production">Production</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Case Study</h2>

          <div>
            <label className="label">Full Case Study</label>
            <textarea className="textarea" rows={8} {...register('full_case_study')} />
          </div>

          <div>
            <label className="label">Problem</label>
            <textarea className="textarea" rows={4} {...register('problem')} />
          </div>

          <div>
            <label className="label">Solution</label>
            <textarea className="textarea" rows={4} {...register('solution')} />
          </div>
        </div>

        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Links & Media</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">GitHub URL</label>
              <input className="input" placeholder="https://github.com/..." {...register('github_url')} />
            </div>
            <div>
              <label className="label">Live URL</label>
              <input className="input" placeholder="https://..." {...register('live_url')} />
            </div>
          </div>

          <div>
            <label className="label">Technologies (comma-separated)</label>
            <input className="input" placeholder="React, Node.js, Tailwind" {...register('technologies')} />
          </div>

          <div>
            <label className="label">Cover Image URL</label>
            <input className="input" placeholder="https://..." {...register('cover_image')} />
          </div>
        </div>

        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Settings</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Display Order</label>
              <input type="number" className="input" {...register('display_order')} />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-surface-300 dark:border-surface-700 text-primary-600 focus:ring-primary-500" {...register('is_published')} />
              <span className="text-sm text-surface-700 dark:text-surface-300">Published</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-surface-300 dark:border-surface-700 text-primary-600 focus:ring-primary-500" {...register('is_featured')} />
              <span className="text-sm text-surface-700 dark:text-surface-300">Featured</span>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : isNew ? 'Create Project' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate('/admin/projects')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
