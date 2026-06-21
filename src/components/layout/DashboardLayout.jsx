import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import {
  LayoutDashboard, FolderKanban, Briefcase, Code2, Award,
  Link2, FileText, Settings, BarChart3, LogOut, Sun, Moon,
  ChevronLeft, ChevronRight, ExternalLink
} from 'lucide-react'
import { useState } from 'react'

const sidebarLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/admin/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/admin/experience', icon: Briefcase, label: 'Experience' },
  { to: '/admin/skills', icon: Code2, label: 'Skills' },
  { to: '/admin/certifications', icon: Award, label: 'Certifications' },
  { to: '/admin/social', icon: Link2, label: 'Social Links' },
  { to: '/admin/resume', icon: FileText, label: 'Resume' },
  { to: '/admin/settings', icon: Settings, label: 'Site Settings' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
]

export default function DashboardLayout() {
  const { signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="flex min-h-screen bg-surface-50 dark:bg-surface-950">
      <aside
        className={`fixed left-0 top-0 z-40 h-full border-r border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 transition-all duration-200 ${
          collapsed ? 'w-14' : 'w-56'
        }`}
      >
        <div className="flex h-14 items-center justify-between px-3 border-b border-surface-200 dark:border-surface-800">
          {!collapsed && (
            <span className="text-xs font-bold tracking-tight text-surface-900 dark:text-surface-50">
              CMS<span className="text-primary-600">.</span>
            </span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-md text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <nav className="p-1.5 space-y-0.5">
          {sidebarLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
            >
              <link.icon size={16} />
              {!collapsed && <span>{link.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className={`absolute bottom-0 left-0 right-0 p-1.5 border-t border-surface-200 dark:border-surface-800 ${collapsed ? 'space-y-0.5' : ''}`}>
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-md text-sm font-medium text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors ${collapsed ? 'justify-center px-0' : ''}`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {!collapsed && <span>{theme === 'dark' ? 'Light' : 'Dark'} Mode</span>}
          </button>
          <button
            onClick={handleSignOut}
            className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-md text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors ${collapsed ? 'justify-center px-0' : ''}`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className={`flex-1 transition-all duration-200 ${collapsed ? 'ml-14' : 'ml-56'}`}>
        <header className="sticky top-0 z-30 h-14 border-b border-surface-200 dark:border-surface-800 bg-white/80 dark:bg-surface-950/80 backdrop-blur-lg">
          <div className="flex items-center justify-end h-full px-6 gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            >
              View Site
              <ExternalLink size={12} />
            </a>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
