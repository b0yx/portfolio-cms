import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import {
  FolderKanban, Briefcase, Code2, Award, Plus, ArrowRight,
  FileText, Eye, Clock, CheckCircle, XCircle
} from 'lucide-react'

export default function DashboardHome() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentProjects, setRecentProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [projectsCount, publishedCount, draftsCount, skillsCount, expCount, certCount, projects] = await Promise.all([
          supabase.from('projects').select('*', { count: 'exact', head: true }),
          supabase.from('projects').select('*', { count: 'exact', head: true }).eq('is_published', true),
          supabase.from('projects').select('*', { count: 'exact', head: true }).eq('is_published', false),
          supabase.from('skills').select('*', { count: 'exact', head: true }),
          supabase.from('experiences').select('*', { count: 'exact', head: true }),
          supabase.from('certifications').select('*', { count: 'exact', head: true }),
          supabase.from('projects').select('*').order('created_at', { ascending: false }).limit(5),
        ])

        setStats({
          totalProjects: projectsCount.count || 0,
          published: publishedCount.count || 0,
          drafts: draftsCount.count || 0,
          totalSkills: skillsCount.count || 0,
          totalExperience: expCount.count || 0,
          totalCertifications: certCount.count || 0,
        })
        setRecentProjects(projects.data || [])
      } catch (err) {
        console.error('Failed to load dashboard data', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const statCards = [
    { label: 'Total Projects', value: stats?.totalProjects ?? '-', icon: FolderKanban, color: 'text-primary-600', href: '/admin/projects' },
    { label: 'Published', value: stats?.published ?? '-', icon: CheckCircle, color: 'text-accent-600', href: '/admin/projects' },
    { label: 'Drafts', value: stats?.drafts ?? '-', icon: XCircle, color: 'text-yellow-600', href: '/admin/projects' },
    { label: 'Skills', value: stats?.totalSkills ?? '-', icon: Code2, color: 'text-blue-600', href: '/admin/skills' },
    { label: 'Experience', value: stats?.totalExperience ?? '-', icon: Briefcase, color: 'text-violet-600', href: '/admin/experience' },
    { label: 'Certifications', value: stats?.totalCertifications ?? '-', icon: Award, color: 'text-emerald-600', href: '/admin/certifications' },
  ]

  const statusBadge = (published) =>
    published
      ? <span className="badge-green flex items-center gap-1"><Eye size={12} /> Published</span>
      : <span className="badge-yellow flex items-center gap-1"><Clock size={12} /> Draft</span>

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-heading">Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}</h1>
        <p className="section-subheading">Here's what's happening with your portfolio.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-1/2 mb-3" />
              <div className="h-8 bg-surface-200 dark:bg-surface-700 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {statCards.map(card => (
            <Link key={card.label} to={card.href} className="card hover:border-primary-500/30 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-surface-500 dark:text-surface-400">{card.label}</p>
                <card.icon size={20} className={card.color} />
              </div>
              <p className="text-3xl font-bold text-surface-900 dark:text-surface-50 mt-2">{card.value}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Recent Projects</h2>
            <Link to="/admin/projects" className="text-sm text-primary-600 hover:text-primary-500 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <div className="empty-state py-8">
              <FolderKanban size={32} className="empty-state-icon" />
              <p className="empty-state-title">No projects yet</p>
              <p className="empty-state-text">Create your first project to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.map(project => (
                <Link
                  key={project.id}
                  to={`/admin/projects/${project.id}/edit`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {project.cover_image ? (
                      <img src={project.cover_image} alt="" className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center flex-shrink-0">
                        <FileText size={16} className="text-surface-400" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate">{project.title}</p>
                      <p className="text-xs text-surface-500 dark:text-surface-400 truncate">{project.category || 'Uncategorized'}</p>
                    </div>
                  </div>
                  {statusBadge(project.is_published)}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link to="/admin/projects/new" className="flex items-center gap-3 p-4 rounded-lg border border-surface-200 dark:border-surface-700 hover:border-primary-500/50 transition-colors">
              <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600">
                <Plus size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-surface-900 dark:text-surface-50">New Project</p>
                <p className="text-xs text-surface-500">Add a portfolio project</p>
              </div>
            </Link>
            <Link to="/admin/experience/new" className="flex items-center gap-3 p-4 rounded-lg border border-surface-200 dark:border-surface-700 hover:border-primary-500/50 transition-colors">
              <div className="p-2 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-600">
                <Briefcase size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-surface-900 dark:text-surface-50">New Experience</p>
                <p className="text-xs text-surface-500">Add work experience</p>
              </div>
            </Link>
            <Link to="/admin/skills" className="flex items-center gap-3 p-4 rounded-lg border border-surface-200 dark:border-surface-700 hover:border-primary-500/50 transition-colors">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600">
                <Code2 size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-surface-900 dark:text-surface-50">Manage Skills</p>
                <p className="text-xs text-surface-500">Update your skills</p>
              </div>
            </Link>
            <Link to="/admin/settings" className="flex items-center gap-3 p-4 rounded-lg border border-surface-200 dark:border-surface-700 hover:border-primary-500/50 transition-colors">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600">
                <FileText size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-surface-900 dark:text-surface-50">Site Settings</p>
                <p className="text-xs text-surface-500">Edit profile & SEO</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
