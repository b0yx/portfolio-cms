import { User } from 'lucide-react'

export default function AboutSection({ settings }) {
  const aboutText = settings?.about_text
  if (!aboutText) return null

  return (
    <section id="about" className="border-t border-surface-200 dark:border-surface-800 py-20 lg:py-28 bg-white dark:bg-surface-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 text-xs font-medium mb-4">
            <User size={12} />
            About
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
            About Me
          </h2>
          <div className="mt-6 text-base sm:text-lg text-surface-600 dark:text-surface-400 leading-relaxed space-y-4 whitespace-pre-line">
            {aboutText}
          </div>
        </div>
      </div>
    </section>
  )
}
