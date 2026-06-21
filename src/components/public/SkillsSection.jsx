import { Code2 } from 'lucide-react'

export default function SkillsSection({ skills }) {
  const grouped = skills.reduce((acc, skill) => {
    const category = skill.category || 'Other'
    if (!acc[category]) acc[category] = []
    acc[category].push(skill)
    return acc
  }, {})

  const categories = Object.keys(grouped).sort()

  return (
    <section id="skills" className="border-t border-surface-200 dark:border-surface-800 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-medium text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-3">
            Skills
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
            Technologies & Tools
          </h2>
        </div>

        {skills?.length > 0 ? (
          <div className="space-y-10">
            {categories.map(category => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-4">
                  {category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {grouped[category].map(skill => (
                    <div
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-100 dark:bg-surface-800 text-sm font-medium text-surface-700 dark:text-surface-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                    >
                      {skill.icon ? (
                        <span className="text-sm">{skill.icon}</span>
                      ) : (
                        <Code2 size={14} className="text-surface-400" />
                      )}
                      {skill.name}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
              <Code2 size={28} className="text-surface-400" />
            </div>
            <p className="text-base font-semibold text-surface-700 dark:text-surface-300">No skills added yet</p>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">Skills will appear here once added.</p>
          </div>
        )}
      </div>
    </section>
  )
}
