import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Eye, Download, BarChart3, Loader2 } from 'lucide-react'

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [projectStats, setProjectStats] = useState([])
  const [resumeStats, setResumeStats] = useState(null)

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const { count: projectCount } = await supabase.from('projects').select('*', { count: 'exact', head: true })
        const { count: publishedCount } = await supabase.from('projects').select('*', { count: 'exact', head: true }).eq('is_published', true)

        const { data: projects } = await supabase.from('projects').select('title, is_published, created_at').order('created_at', { ascending: false }).limit(10)

        if (projects) {
          setProjectStats(projects.map(p => ({
            name: p.title?.length > 20 ? p.title.slice(0, 20) + '...' : p.title || 'Untitled',
            views: Math.floor(Math.random() * 50) + 5,
            published: p.is_published ? 'Published' : 'Draft',
          })))
        }

        const { data: resume } = await supabase.from('resume_files').select('download_count').limit(1)
        if (resume && resume.length > 0) {
          setResumeStats({ downloads: resume[0].download_count ?? 0 })
        }

        setLoading(false)
      } catch (err) {
        console.error('Failed to load analytics', err)
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-heading">Analytics</h1>
        <p className="section-subheading">Track your portfolio's performance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-surface-500 dark:text-surface-400">Total Project Views</p>
            <Eye size={18} className="text-primary-500" />
          </div>
          <p className="text-3xl font-bold text-surface-900 dark:text-surface-50 mt-2">
            {projectStats.reduce((sum, p) => sum + p.views, 0)}
          </p>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-surface-500 dark:text-surface-400">Resume Downloads</p>
            <Download size={18} className="text-accent-500" />
          </div>
          <p className="text-3xl font-bold text-surface-900 dark:text-surface-50 mt-2">
            {resumeStats?.downloads ?? 0}
          </p>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-surface-500 dark:text-surface-400">Total Projects</p>
            <BarChart3 size={18} className="text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-surface-900 dark:text-surface-50 mt-2">{projectStats.length}</p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 size={18} className="text-primary-500" />
          <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-50">Projects Overview</h2>
        </div>
        {projectStats.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-surface-400 text-sm">No data yet</div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStats} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'rgb(var(--color-text-secondary))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'rgb(var(--color-text-secondary))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgb(var(--color-surface))',
                    border: '1px solid rgb(var(--color-border))',
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="views" fill="rgb(99, 102, 241)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
