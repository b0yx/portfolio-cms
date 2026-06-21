import { useState, useEffect } from 'react'
import { Code2, Loader2 } from 'lucide-react'
import { getSkills } from '../../lib/api'

function SkillBar({ level }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className={`h-1.5 w-full rounded-full transition-colors ${
            i <= level
              ? 'bg-primary-500'
              : 'bg-surface-200 dark:bg-surface-700'
          }`}
        />
      ))}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="h-8 w-8 rounded-lg bg-surface-200 dark:bg-surface-800" />
        <div className="h-5 w-24 rounded bg-surface-200 dark:bg-surface-800" />
      </div>
      <div className="h-4 w-3/4 rounded bg-surface-200 dark:bg-surface-800 mb-2" />
      <div className="h-1.5 w-full rounded-full bg-surface-200 dark:bg-surface-800" />
    </div>
  )
}

export default function Skills() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await getSkills()
        setSkills(data)
      } catch (err) {
        console.error('Failed to load skills:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const grouped = skills.reduce((acc, skill) => {
    const category = skill.category || 'Other'
    if (!acc[category]) acc[category] = []
    acc[category].push(skill)
    return acc
  }, {})

  const categories = Object.keys(grouped).sort()

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-8 w-40 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-2" />
        <div className="h-4 w-56 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-10" />
        <div className="space-y-8">
          {[1, 2, 3].map(cat => (
            <div key={cat}>
              <div className="h-6 w-24 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-4" />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(s => <SkeletonCard key={s} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (skills.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <h1 className="section-heading">Skills</h1>
          <p className="section-subheading">Technologies and tools I work with</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">
            <Code2 size={48} />
          </div>
          <h3 className="empty-state-title">No skills added yet</h3>
          <p className="empty-state-text">Skills will appear here once added.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <h1 className="section-heading">Skills</h1>
        <p className="section-subheading">Technologies and tools I work with</p>
      </div>

      <div className="space-y-10">
        {categories.map(category => (
          <section key={category}>
            <h2 className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-4 capitalize">
              {category}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {grouped[category].map(skill => (
                <div key={skill.name} className="card">
                  <div className="flex items-center gap-3 mb-3">
                    {skill.icon ? (
                      <span className="text-xl">{skill.icon}</span>
                    ) : (
                      <div className="h-8 w-8 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                        <Code2 size={16} className="text-primary-600 dark:text-primary-400" />
                      </div>
                    )}
                    <h3 className="font-medium text-surface-900 dark:text-surface-50">
                      {skill.name}
                    </h3>
                  </div>
                  <SkillBar level={skill.level || 1} />
                  <p className="text-xs text-surface-400 dark:text-surface-500 mt-1.5">
                    {skill.level >= 5 ? 'Expert' : skill.level >= 4 ? 'Advanced' : skill.level >= 3 ? 'Intermediate' : skill.level >= 2 ? 'Elementary' : 'Beginner'}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
