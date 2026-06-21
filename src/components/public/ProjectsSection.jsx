import { useState } from 'react'
import { ExternalLink, Github, Code, Star } from 'lucide-react'
import ProjectModal from './ProjectModal'

const STATUS_LABELS = {
  planning: 'Planning',
  in_progress: 'In Progress',
  completed: 'Completed',
  production: 'Live',
}

const STATUS_VARIANTS = {
  planning: 'text-yellow-700 dark:text-yellow-300 bg-yellow-50 dark:bg-yellow-900/20',
  in_progress: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20',
  completed: 'text-accent-700 dark:text-accent-300 bg-accent-50 dark:bg-accent-900/20',
  production: 'text-accent-700 dark:text-accent-300 bg-accent-50 dark:bg-accent-900/20',
}

function ProjectCard({ project, onSelect }) {
  return (
    <button
      onClick={() => onSelect(project)}
      className="group text-left w-full rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:border-surface-300 dark:hover:border-surface-700 transition-all duration-300"
    >
      <div className="relative aspect-video overflow-hidden bg-surface-100 dark:bg-surface-800">
        {project.cover_image ? (
          <img
            src={project.cover_image}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Code size={36} className="text-surface-300 dark:text-surface-600" />
          </div>
        )}
        {project.is_featured && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-yellow-400 text-yellow-900 shadow-sm">
            <Star size={10} fill="currentColor" />
            Featured
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/90 dark:bg-surface-900/90 text-xs font-medium text-surface-900 dark:text-surface-50 shadow-sm backdrop-blur-sm">
            View Details →
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-surface-900 dark:text-surface-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {project.title}
          </h3>
          <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${STATUS_VARIANTS[project.status] || ''}`}>
            {STATUS_LABELS[project.status] || project.status}
          </span>
        </div>
        {project.short_description && (
          <p className="text-sm text-surface-500 dark:text-surface-400 line-clamp-2 mb-3 leading-relaxed">
            {project.short_description}
          </p>
        )}
        {project.technologies?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 3).map(tech => (
              <span key={tech} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400">
                {tech}
              </span>
            ))}
            {project.technologies.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-surface-100 dark:bg-surface-800 text-surface-400">
                +{project.technologies.length - 3}
              </span>
            )}
          </div>
        )}
        <div className="mt-3 flex items-center gap-3 pt-3 border-t border-surface-100 dark:border-surface-800">
          {project.github_url && (
            <span className="text-xs text-surface-400 dark:text-surface-500 flex items-center gap-1 hover:text-surface-600 dark:hover:text-surface-300 transition-colors">
              <Github size={12} />
              Source
            </span>
          )}
          {project.live_url && (
            <span className="text-xs text-surface-400 dark:text-surface-500 flex items-center gap-1 hover:text-surface-600 dark:hover:text-surface-300 transition-colors">
              <ExternalLink size={12} />
              Live
            </span>
          )}
          <span className="text-xs text-primary-600 dark:text-primary-400 ml-auto font-medium">
            View Details →
          </span>
        </div>
      </div>
    </button>
  )
}

export default function ProjectsSection({ projects }) {
  const [selectedProject, setSelectedProject] = useState(null)

  const featured = projects.filter(p => p.is_featured)
  const rest = projects.filter(p => !p.is_featured)
  const ordered = [...featured, ...rest]

  return (
    <section id="projects" className="border-t border-surface-200 dark:border-surface-800 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-medium text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-3">
            Projects
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
            Things I&apos;ve Built
          </h2>
        </div>

        {ordered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ordered.map(project => (
              <ProjectCard key={project.id} project={project} onSelect={setSelectedProject} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
              <Code size={28} className="text-surface-400" />
            </div>
            <p className="text-base font-semibold text-surface-700 dark:text-surface-300">No projects yet</p>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">Projects will appear here once published.</p>
          </div>
        )}
      </div>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </section>
  )
}
