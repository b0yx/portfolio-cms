import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Github, Calendar, Tag, AlertCircle, Loader2, ImageOff } from 'lucide-react'
import { getProject } from '../../lib/api'

const STATUS_VARIANTS = {
  planning: 'badge-yellow',
  in_progress: 'badge-blue',
  completed: 'badge-green',
  production: 'badge-green',
}

const STATUS_LABELS = {
  planning: 'Planning',
  in_progress: 'In Progress',
  completed: 'Completed',
  production: 'Live',
}

export default function ProjectDetail() {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        setError(null)
        const data = await getProject(slug)
        if (!data) {
          setError('Project not found')
          return
        }
        setProject(data)
      } catch (err) {
        setError(err.message || 'Failed to load project')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="animate-pulse space-y-6">
          <div className="h-6 w-32 rounded bg-surface-200 dark:bg-surface-800" />
          <div className="h-64 w-full rounded-xl bg-surface-200 dark:bg-surface-800" />
          <div className="h-8 w-3/4 rounded bg-surface-200 dark:bg-surface-800" />
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-full bg-surface-200 dark:bg-surface-800" />
            <div className="h-6 w-24 rounded-full bg-surface-200 dark:bg-surface-800" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-surface-200 dark:bg-surface-800" />
            <div className="h-4 w-5/6 rounded bg-surface-200 dark:bg-surface-800" />
            <div className="h-4 w-4/6 rounded bg-surface-200 dark:bg-surface-800" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="empty-state">
          <div className="empty-state-icon">
            <AlertCircle size={48} />
          </div>
          <h3 className="empty-state-title">Project not found</h3>
          <p className="empty-state-text">{error}</p>
          <Link to="/projects" className="btn-secondary mt-4">
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-500 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-8"
      >
        <ArrowLeft size={16} />
        Back to Projects
      </Link>

      {/* Cover Image */}
      {project.cover_image ? (
        <img
          src={project.cover_image}
          alt={project.title}
          className="w-full h-64 sm:h-80 object-cover rounded-xl mb-8 shadow-sm"
        />
      ) : (
        <div className="w-full h-64 sm:h-80 rounded-xl mb-8 bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
          <ImageOff size={48} className="text-surface-400" />
        </div>
      )}

      {/* Title & Status */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-surface-900 dark:text-surface-50">
            {project.title}
          </h1>
          <span className={STATUS_VARIANTS[project.status] || 'badge-gray'}>
            {STATUS_LABELS[project.status] || project.status}
          </span>
        </div>
        {project.short_description && (
          <p className="text-lg text-surface-500 dark:text-surface-400">
            {project.short_description}
          </p>
        )}
      </div>

      {/* Tech Stack */}
      {project.technologies?.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2 flex items-center gap-1.5">
            <Tag size={14} />
            Tech Stack
          </h3>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map(tech => (
              <span key={tech} className="badge-blue">{tech}</span>
            ))}
          </div>
        </div>
      )}

      {/* Links */}
      {(project.github_url || project.live_url) && (
        <div className="mb-8 flex flex-wrap gap-3">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <Github size={16} />
              View Source
              <ExternalLink size={14} />
            </a>
          )}
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <ExternalLink size={16} />
              Live Demo
            </a>
          )}
        </div>
      )}

      {/* Problem / Solution / Case Study */}
      <div className="space-y-8">
        {project.problem && (
          <section>
            <h2 className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-3">Problem</h2>
            <div className="prose prose-sm max-w-none text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
              {project.problem}
            </div>
          </section>
        )}

        {project.solution && (
          <section>
            <h2 className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-3">Solution</h2>
            <div className="prose prose-sm max-w-none text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
              {project.solution}
            </div>
          </section>
        )}

        {project.full_case_study && (
          <section>
            <h2 className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-3">Case Study</h2>
            <div className="prose prose-sm max-w-none text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
              {project.full_case_study}
            </div>
          </section>
        )}
      </div>

      {/* Gallery */}
      {project.images?.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-6">Gallery</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {project.images.map((img, idx) => (
              <div key={img.id || idx}>
                <img
                  src={img.image_url}
                  alt={img.caption || `Gallery image ${idx + 1}`}
                  className="w-full h-48 object-cover rounded-lg shadow-sm"
                />
                {img.caption && (
                  <p className="mt-1.5 text-xs text-surface-500 dark:text-surface-400">{img.caption}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
