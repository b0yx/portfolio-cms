import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Download, MapPin, Calendar, ExternalLink, Github, Globe, Mail, Linkedin, MessageCircle, Briefcase, Code, Loader2 } from 'lucide-react'
import { getSiteSettings, getProjects, getSkills, getExperiences, getSocialLinks, getResumeUrl } from '../../lib/api'
import { PROJECT_STATUS } from '../../lib/constants'

function getStatusBadge(status) {
  const statusMap = {
    planning: 'badge-yellow',
    in_progress: 'badge-blue',
    completed: 'badge-green',
    production: 'badge-green',
  }
  const labelMap = {
    planning: 'Planning',
    in_progress: 'In Progress',
    completed: 'Completed',
    production: 'Live',
  }
  return <span className={statusMap[status] || 'badge-gray'}>{labelMap[status] || status}</span>
}

function Skeleton({ className }) {
  return <div className={`animate-pulse rounded-lg bg-surface-200 dark:bg-surface-800 ${className || ''}`} />
}

function SocialIcon({ url, icon: Icon, label }) {
  if (!url) return null
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
      aria-label={label}
    >
      <Icon size={18} />
      <span className="hidden sm:inline">{label}</span>
    </a>
  )
}

export default function Home() {
  const [settings, setSettings] = useState(null)
  const [projects, setProjects] = useState([])
  const [skills, setSkills] = useState([])
  const [experiences, setExperiences] = useState([])
  const [socialLinks, setSocialLinks] = useState(null)
  const [resumeUrl, setResumeUrl] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [s, p, sk, e, sl, r] = await Promise.all([
          getSiteSettings(),
          getProjects(true),
          getSkills(),
          getExperiences(),
          getSocialLinks(),
          getResumeUrl(),
        ])
        setSettings(s)
        setProjects(p)
        setSkills(sk || [])
        setExperiences(e || [])
        setSocialLinks(sl)
        setResumeUrl(r)
      } catch (err) {
        console.error('Failed to load home data:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-6 w-80" />
            <Skeleton className="h-4 w-96" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
          <Skeleton className="h-64 w-64 rounded-full" />
        </div>
        <div className="mt-20 space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    )
  }

  const name = settings?.full_name || 'Khalid Al-Absi'
  const title = settings?.job_title || 'ERP Developer'
  const headline = settings?.short_headline || ''
  const topSkills = skills.slice(0, 8)
  const latestExperiences = experiences.slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
              {name}
            </h1>
            <p className="mt-3 text-xl sm:text-2xl font-medium text-primary-600 dark:text-primary-400">
              {title}
            </p>
            {headline && (
              <p className="mt-4 text-lg text-surface-500 dark:text-surface-400 max-w-2xl">
                {headline}
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start">
              <Link to="/projects" className="btn-primary">
                View Projects
                <ArrowUpRight size={16} />
              </Link>
              {resumeUrl?.public_url && (
                <a
                  href={resumeUrl.public_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Download size={16} />
                  Download Resume
                </a>
              )}
            </div>
          </div>
          {settings?.profile_photo && (
            <div className="shrink-0">
              <img
                src={settings.profile_photo}
                alt={name}
                className="h-56 w-56 lg:h-64 lg:w-64 rounded-full object-cover border-4 border-surface-200 dark:border-surface-700 shadow-lg"
              />
            </div>
          )}
        </div>
      </section>

      {/* Featured Projects */}
      {projects.length > 0 && (
        <section className="border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
            <h2 className="section-heading">Featured Projects</h2>
            <p className="section-subheading">Some of my recent work</p>
            <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <Link
                  key={project.id}
                  to={`/projects/${project.slug}`}
                  className="card group cursor-pointer"
                >
                  {project.cover_image ? (
                    <img
                      src={project.cover_image}
                      alt={project.title}
                      className="w-full h-40 object-cover rounded-lg mb-4"
                    />
                  ) : (
                    <div className="w-full h-40 rounded-lg mb-4 bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                      <Code size={32} className="text-surface-400" />
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-surface-900 dark:text-surface-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {project.title}
                    </h3>
                    {getStatusBadge(project.status)}
                  </div>
                  {project.short_description && (
                    <p className="text-sm text-surface-500 dark:text-surface-400 line-clamp-2 mb-3">
                      {project.short_description}
                    </p>
                  )}
                  {project.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 4).map(tech => (
                        <span key={tech} className="badge-gray text-xs">
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="badge-gray text-xs">+{project.technologies.length - 4}</span>
                      )}
                    </div>
                  )}
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link to="/projects" className="btn-secondary">
                View All Projects
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Skills Summary */}
      {topSkills.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="section-heading">Skills</h2>
          <p className="section-subheading">Technologies and tools I work with</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {topSkills.map(skill => (
              <span key={skill.name} className="badge-gray text-sm px-3 py-1">
                {skill.icon && <span className="mr-1.5">{skill.icon}</span>}
                {skill.name}
              </span>
            ))}
            {skills.length > 8 && (
              <Link to="/skills" className="badge-blue text-sm px-3 py-1 cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-colors">
                +{skills.length - 8} more
              </Link>
            )}
          </div>
          {skills.length > 8 && (
            <div className="mt-4">
              <Link to="/skills" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                View all skills →
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Experience Summary */}
      {latestExperiences.length > 0 && (
        <section className="border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
            <h2 className="section-heading">Experience</h2>
            <p className="section-subheading">My professional journey</p>
            <div className="mt-8 space-y-6">
              {latestExperiences.map(exp => (
                <div key={exp.id} className="flex gap-4">
                  <div className="shrink-0 h-10 w-10 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                    <Briefcase size={20} className="text-surface-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-surface-900 dark:text-surface-50">
                      {exp.position}
                    </h3>
                    <p className="text-sm text-surface-500 dark:text-surface-400">
                      {exp.company}
                    </p>
                    <p className="text-xs text-surface-400 dark:text-surface-500 mt-0.5 flex items-center gap-1">
                      <Calendar size={12} />
                      {exp.start_date
                        ? new Date(exp.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
                        : ''}
                      {' — '}
                      {exp.end_date
                        ? new Date(exp.end_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
                        : 'Present'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link to="/experience" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                View full experience →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Social Links */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <SocialIcon url={socialLinks?.email && `mailto:${socialLinks.email}`} icon={Mail} label="Email" />
          <SocialIcon url={socialLinks?.linkedin_url} icon={Linkedin} label="LinkedIn" />
          <SocialIcon url={socialLinks?.github_url} icon={Github} label="GitHub" />
          <SocialIcon url={socialLinks?.whatsapp} icon={MessageCircle} label="WhatsApp" />
          {socialLinks?.website && (
            <SocialIcon url={socialLinks.website} icon={Globe} label="Website" />
          )}
        </div>
      </section>
    </div>
  )
}
