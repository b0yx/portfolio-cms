import { useState, useEffect } from 'react'
import { Briefcase, Calendar, Loader2 } from 'lucide-react'
import { getExperiences } from '../../lib/api'

function TimelineDot() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="h-3 w-3 rounded-full border-2 border-primary-500 bg-primary-100 dark:bg-primary-900/40 z-10" />
    </div>
  )
}

function TimelineLine() {
  return (
    <div className="absolute left-[5.5px] top-3 bottom-0 w-0.5 bg-surface-200 dark:bg-surface-700" />
  )
}

function SkeletonEntry() {
  return (
    <div className="flex gap-5 animate-pulse">
      <div className="flex flex-col items-center">
        <div className="h-3 w-3 rounded-full bg-surface-200 dark:bg-surface-800" />
      </div>
      <div className="flex-1 pb-8 space-y-2">
        <div className="h-5 w-48 rounded bg-surface-200 dark:bg-surface-800" />
        <div className="h-4 w-36 rounded bg-surface-200 dark:bg-surface-800" />
        <div className="h-3 w-28 rounded bg-surface-200 dark:bg-surface-800" />
        <div className="h-4 w-full rounded bg-surface-200 dark:bg-surface-800" />
        <div className="h-4 w-4/5 rounded bg-surface-200 dark:bg-surface-800" />
      </div>
    </div>
  )
}

export default function Experience() {
  const [experiences, setExperiences] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await getExperiences()
        setExperiences(data)
      } catch (err) {
        console.error('Failed to load experiences:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-8 w-48 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-2" />
        <div className="h-4 w-64 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-10" />
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => <SkeletonEntry key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <h1 className="section-heading">Experience</h1>
        <p className="section-subheading">My professional journey and work history</p>
      </div>

      {experiences.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Briefcase size={48} />
          </div>
          <h3 className="empty-state-title">No experience yet</h3>
          <p className="empty-state-text">Experience entries will appear here once added.</p>
        </div>
      ) : (
        <div className="relative">
          <TimelineLine />
          <div className="space-y-2">
            {experiences.map((exp, idx) => {
              const isLast = idx === experiences.length - 1
              const startDate = exp.start_date
                ? new Date(exp.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
                : ''
              const endDate = exp.is_current
                ? 'Present'
                : exp.end_date
                  ? new Date(exp.end_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
                  : 'Present'

              return (
                <div key={exp.id} className="flex gap-5 group">
                  <div className="flex flex-col items-center">
                    <TimelineDot />
                  </div>
                  <div className={`flex-1 ${isLast ? '' : 'pb-8'}`}>
                    <h3 className="font-semibold text-lg text-surface-900 dark:text-surface-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {exp.position}
                    </h3>
                    <p className="text-surface-500 dark:text-surface-400 font-medium">
                      {exp.company}
                    </p>
                    <p className="text-xs text-surface-400 dark:text-surface-500 mt-1 flex items-center gap-1">
                      <Calendar size={12} />
                      {startDate} — {endDate}
                    </p>
                    {exp.description && (
                      <p className="mt-3 text-sm text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
                        {exp.description}
                      </p>
                    )}
                    {exp.technologies?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {exp.technologies.map(tech => (
                          <span key={tech} className="badge-gray text-xs">{tech}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
