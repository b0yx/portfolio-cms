import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Save, ArrowLeft, Loader2 } from 'lucide-react'

const schema = z.object({
  company: z.string().min(1, 'Company is required'),
  position: z.string().min(1, 'Position is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().optional(),
  is_current: z.boolean(),
  description: z.string().optional(),
  technologies: z.string().optional(),
  display_order: z.coerce.number().int().optional(),
})

export default function EditExperience() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = id === 'new'
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      company: '',
      position: '',
      start_date: '',
      end_date: '',
      is_current: false,
      description: '',
      technologies: '',
      display_order: 0,
    }
  })

  const isCurrent = watch('is_current')

  useEffect(() => {
    if (!isNew && id) {
      supabase.from('experiences').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
          reset({
            ...data,
            start_date: data.start_date ? data.start_date.split('T')[0] : '',
            end_date: data.end_date ? data.end_date.split('T')[0] : '',
            technologies: data.technologies ? (Array.isArray(data.technologies) ? data.technologies.join(', ') : data.technologies) : '',
          })
        }
        setLoading(false)
      })
    }
  }, [id, isNew, reset])

  const onSubmit = async (data) => {
    setSaving(true)
    const payload = {
      ...data,
      end_date: data.is_current ? null : data.end_date || null,
      technologies: data.technologies ? data.technologies.split(',').map(t => t.trim()).filter(Boolean) : [],
    }

    if (isNew) {
      await supabase.from('experiences').insert(payload)
    } else {
      await supabase.from('experiences').update(payload).eq('id', id)
    }
    setSaving(false)
    navigate('/admin/experience')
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
      <div>
        <button onClick={() => navigate('/admin/experience')} className="btn-ghost btn-sm mb-2">
          <ArrowLeft size={16} /> Back to Experience
        </button>
        <h1 className="section-heading">{isNew ? 'New Experience' : 'Edit Experience'}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Company *</label>
              <input className={`input ${errors.company ? 'border-red-500' : ''}`} {...register('company')} />
              {errors.company && <p className="text-sm text-red-500 mt-1">{errors.company.message}</p>}
            </div>
            <div>
              <label className="label">Position *</label>
              <input className={`input ${errors.position ? 'border-red-500' : ''}`} {...register('position')} />
              {errors.position && <p className="text-sm text-red-500 mt-1">{errors.position.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Start Date *</label>
              <input type="date" className={`input ${errors.start_date ? 'border-red-500' : ''}`} {...register('start_date')} />
              {errors.start_date && <p className="text-sm text-red-500 mt-1">{errors.start_date.message}</p>}
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" className="input" disabled={isCurrent} {...register('end_date')} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-surface-300 dark:border-surface-700 text-primary-600 focus:ring-primary-500" {...register('is_current')} />
                <span className="text-sm text-surface-700 dark:text-surface-300">Current position</span>
              </label>
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="textarea" rows={4} {...register('description')} />
          </div>

          <div>
            <label className="label">Technologies (comma-separated)</label>
            <input className="input" placeholder="React, Node.js, Python" {...register('technologies')} />
          </div>

          <div>
            <label className="label">Display Order</label>
            <input type="number" className="input" {...register('display_order')} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : isNew ? 'Create Experience' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate('/admin/experience')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}
