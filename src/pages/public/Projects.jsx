import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, ExternalLink, Github, Code, Search, Loader2 } from 'lucide-react'
import { getProjects } from '../../lib/api'

const STATUS_LABELS = {
  planning: 'Planning',
  in_progress: 'In Progress',
  completed: 'Completed',
  production: 'Live',
}

const STATUS_VARIANTS = {
  planning: 'badge-yellow',
  in_progress: 'badge-blue',
  completed: 'badge-green',
  production: 'badge-green',
}

function getStatusBadge(status) {
  const variant = STATUS_VARIANTS[status] || 'badge-gray'
  const label = STATUS_LABELS[status] || status
  return <span className={variant}>{label}</span>
}

function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="w-full h-44 rounded-lg mb-4 bg-surface-200 dark:bg-surface-800" />
      <div className="h-5 w-3/4 rounded bg-surface-200 dark:bg-surface-800 mb-2" />
      <div className="h-4 w-full rounded bg-surface-200 dark:bg-surface-800 mb-1" />
      <div className="h-4 w-2/3 rounded bg-surface-200 dark:bg-surface-800 mb-4" />
      <div className="flex gap-2">
        <div className="h-5 w-16 rounded-full bg-surface-200 dark:bg-surface-800" />
        <div className="h-5 w-20 rounded-full bg-surface-200 dark:bg-surface-800" />
        <div className="h-5 w-14 rounded-full bg-surface-200 dark:bg-surface-800" />
      </div>
    </div>
  )
}

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    async function load() {
      try {
        const data = await getProjects()
        setProjects(data)
      } catch (err) {
        console.error('Failed to load projects:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const categories = [...new Set(projects.map(p => p.category).filter(Boolean))]
  const filtered = filter === 'all' ? projects : projects.filter(p => p.category === filter)

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-8 w-48 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-2" />
        <div className="h-4 w-72 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-8" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-8">
        <h1 className="section-heading">Projects</h1>
        <p className="section-subheading">Things I have built and contributed to</p>
      </div>

      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                filter === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <FolderOpen size={48} />
          </div>
          <h3 className="empty-state-title">No projects found</h3>
          <p className="empty-state-text">
            {projects.length === 0
              ? 'Projects will appear here once published.'
              : 'No projects match this category.'}
          </p>
          {filter !== 'all' && (
            <button onClick={() => setFilter('all')} className="btn-secondary mt-4">
              Clear filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(project => (
            <Link
              key={project.id}
              to={`/projects/${project.slug}`}
              className="card group cursor-pointer flex flex-col"
            >
              {project.cover_image ? (
                <img
                  src={project.cover_image}
                  alt={project.title}
                  className="w-full h-44 object-cover rounded-lg mb-4"
                />
              ) : (
                <div className="w-full h-44 rounded-lg mb-4 bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                  <Code size={40} className="text-surface-400" />
                </div>
              )}
              <div className="flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="font-semibold text-surface-900 dark:text-surface-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {project.title}
                  </h3>
                  {getStatusBadge(project.status)}
                </div>
                {project.short_description && (
                  <p className="text-sm text-surface-500 dark:text-surface-400 line-clamp-2 mb-3 flex-1">
                    {project.short_description}
                  </p>
                )}
                {project.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.technologies.slice(0, 5).map(tech => (
                      <span key={tech} className="badge-gray text-xs">{tech}</span>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-3 pt-2 border-t border-surface-100 dark:border-surface-800">
                  {project.github_url && (
                    <span className="text-xs text-surface-400 dark:text-surface-500 flex items-center gap-1 group-hover:text-surface-600 dark:group-hover:text-surface-300 transition-colors">
                      <Github size={14} />
                      Source
                    </span>
                  )}
                  {project.live_url && (
                    <span className="text-xs text-surface-400 dark:text-surface-500 flex items-center gap-1 group-hover:text-surface-600 dark:group-hover:text-surface-300 transition-colors">
                      <ExternalLink size={14} />
                      Live Demo
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
