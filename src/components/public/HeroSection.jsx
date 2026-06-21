import { Link } from 'react-router-dom'
import { ArrowUpRight, Download, Mail, ChevronDown } from 'lucide-react'

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

export default function HeroSection({ settings, resumeUrl, stats }) {
  const name = settings?.full_name || 'Khalid Al-Absi'
  const title = settings?.job_title || 'ERP Developer'
  const headline = settings?.short_headline || ''
  const portrait = settings?.profile_photo

  const statItems = [
    { label: 'Technologies', value: stats?.technologies },
    { label: 'Experience', value: stats?.experience },
    { label: 'Projects', value: stats?.projects },
    { label: 'Certifications', value: stats?.certifications },
  ].filter(s => s.value)

  return (
    <section id="home" className="relative min-h-[90vh] flex items-center">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="flex items-center gap-12 lg:gap-20">
          <div className={`${portrait ? 'max-w-xl' : 'max-w-3xl'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-surface-200 dark:border-surface-800 text-xs text-surface-500 dark:text-surface-400 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-500 animate-pulse" />
              Available for opportunities
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-surface-900 dark:text-surface-50 leading-[1.05]">
              {name}
            </h1>

            <p className="mt-4 text-xl sm:text-2xl text-primary-600 dark:text-primary-400 font-medium">
              {title}
            </p>

            {headline && (
              <p className="mt-4 text-base sm:text-lg text-surface-500 dark:text-surface-400 max-w-xl leading-relaxed">
                {headline}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => scrollTo('projects')} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm">
                View Projects
                <ArrowUpRight size={16} />
              </button>
              {resumeUrl?.public_url && (
                <a href={resumeUrl.public_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-surface-300 dark:border-surface-700 text-surface-700 dark:text-surface-300 text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                  <Download size={16} />
                  Resume
                </a>
              )}
              <button onClick={() => scrollTo('contact')} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-surface-600 dark:text-surface-400 text-sm font-medium hover:text-surface-900 dark:hover:text-surface-100 transition-colors">
                <Mail size={16} />
                Contact
              </button>
            </div>

            {statItems.length > 0 && (
              <div className="mt-12 pt-8 border-t border-surface-200 dark:border-surface-800">
                <div className="flex flex-wrap gap-x-10 gap-y-4">
                  {statItems.map(stat => (
                    <div key={stat.label}>
                      <p className="text-2xl font-bold tracking-tight text-surface-900 dark:text-surface-50">{stat.value}</p>
                      <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {portrait && (
            <div className="hidden lg:block shrink-0">
              <div className="relative">
                <div className="w-72 h-72 rounded-2xl overflow-hidden border border-surface-200 dark:border-surface-800 shadow-sm">
                  <img src={portrait} alt={name} className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-3 -right-3 w-24 h-24 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-surface-200 dark:border-surface-800 flex items-center justify-center shadow-sm">
                  <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">{statItems[2]?.value || '0'}+</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-16 flex justify-center">
          <button onClick={() => scrollTo('skills')} className="animate-bounce text-surface-400 dark:text-surface-500 hover:text-surface-600 dark:hover:text-surface-400 transition-colors">
            <ChevronDown size={20} />
          </button>
        </div>
      </div>
    </section>
  )
}
