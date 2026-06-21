import { useEffect, useCallback } from 'react'
import { X, ExternalLink, Github, Tag } from 'lucide-react'

export default function ProjectModal({ project, onClose }) {
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [handleKeyDown])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl mx-auto my-8 lg:my-16 px-4">
        <div className="relative bg-white dark:bg-surface-900 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-800 overflow-hidden">
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-surface-200 dark:border-surface-800 bg-white/80 dark:bg-surface-900/80 backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50 truncate">
              {project.title}
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {project.cover_image && (
              <img
                src={project.cover_image}
                alt={project.title}
                className="w-full rounded-xl object-cover aspect-video"
              />
            )}

            {project.short_description && (
              <p className="text-base text-surface-600 dark:text-surface-400 leading-relaxed">
                {project.short_description}
              </p>
            )}

            {project.technologies?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-3 flex items-center gap-1.5">
                  <Tag size={14} />
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map(tech => (
                    <span key={tech} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-surface-300 dark:border-surface-700 text-sm font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                  <Github size={16} />
                  View Source
                  <ExternalLink size={14} />
                </a>
              )}
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm">
                  <ExternalLink size={16} />
                  Live Demo
                </a>
              )}
            </div>

            {project.problem && (
              <section>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-50 mb-3">Problem</h3>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
                  {project.problem}
                </p>
              </section>
            )}

            {project.solution && (
              <section>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-50 mb-3">Solution</h3>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
                  {project.solution}
                </p>
              </section>
            )}

            {project.full_case_study && (
              <section>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-50 mb-3">Case Study</h3>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-line">
                  {project.full_case_study}
                </p>
              </section>
            )}

            {project.images?.length > 0 && (
              <section>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-50 mb-4">Gallery</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {project.images.map((img, idx) => (
                    <div key={img.id || idx}>
                      <img
                        src={img.image_url}
                        alt={img.caption || `Gallery ${idx + 1}`}
                        className="w-full rounded-lg object-cover aspect-video"
                      />
                      {img.caption && (
                        <p className="mt-1 text-xs text-surface-500 dark:text-surface-400">{img.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
