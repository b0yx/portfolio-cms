import { Briefcase } from 'lucide-react'

function TimelineEntry({ exp, isLast }) {
  const startDate = exp.start_date
    ? new Date(exp.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    : ''
  const endDate = exp.is_current
    ? 'Present'
    : exp.end_date
      ? new Date(exp.end_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
      : 'Present'

  return (
    <div className="relative flex gap-6">
      <div className="flex flex-col items-center">
        <div className="h-3 w-3 rounded-full border-2 border-primary-500 bg-white dark:bg-surface-900 z-10 mt-1.5 shadow-sm" />
        {!isLast && <div className="w-px flex-1 bg-gradient-to-b from-surface-200 dark:from-surface-700 to-transparent mt-1" />}
      </div>
      <div className={`flex-1 ${isLast ? '' : 'pb-12'}`}>
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 mb-2">
          {startDate} — {endDate}
        </div>
        <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-50">
          {exp.position}
        </h3>
        <p className="text-base text-surface-500 dark:text-surface-400 font-medium">
          {exp.company}
        </p>
        {exp.description && (
          <p className="mt-2 text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
            {exp.description}
          </p>
        )}
        {exp.technologies?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {exp.technologies.map(tech => (
              <span key={tech} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400">
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ExperienceSection({ experiences }) {
  return (
    <section id="experience" className="border-t border-surface-200 dark:border-surface-800 py-20 lg:py-28 bg-white dark:bg-surface-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-medium text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-3">
            Experience
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
            Professional Journey
          </h2>
        </div>

        {experiences?.length > 0 ? (
          <div className="max-w-3xl">
            {experiences.map((exp, idx) => (
              <TimelineEntry key={exp.id} exp={exp} isLast={idx === experiences.length - 1} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
              <Briefcase size={28} className="text-surface-400" />
            </div>
            <p className="text-base font-semibold text-surface-700 dark:text-surface-300">No experience yet</p>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">Experience entries will appear here once added.</p>
          </div>
        )}
      </div>
    </section>
  )
}
