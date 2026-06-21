import { useState, useEffect } from 'react'
import { getSiteSettings, getProjects, getSkills, getExperiences, getCertifications, getSocialLinks, getResumeUrl } from '../../lib/api'
import HeroSection from '../../components/public/HeroSection'
import AboutSection from '../../components/public/AboutSection'
import SkillsSection from '../../components/public/SkillsSection'
import ExperienceSection from '../../components/public/ExperienceSection'
import ProjectsSection from '../../components/public/ProjectsSection'
import CertificationsSection from '../../components/public/CertificationsSection'
import ContactSection from '../../components/public/ContactSection'

function Skeleton() {
  return (
    <div className="min-h-screen animate-pulse">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl space-y-4">
          <div className="h-6 w-40 rounded bg-surface-200 dark:bg-surface-800" />
          <div className="h-12 w-96 rounded bg-surface-200 dark:bg-surface-800" />
          <div className="h-6 w-80 rounded bg-surface-200 dark:bg-surface-800" />
          <div className="h-4 w-64 rounded bg-surface-200 dark:bg-surface-800" />
          <div className="flex gap-3 pt-2">
            <div className="h-10 w-32 rounded-lg bg-surface-200 dark:bg-surface-800" />
            <div className="h-10 w-32 rounded-lg bg-surface-200 dark:bg-surface-800" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Portfolio() {
  const [settings, setSettings] = useState(null)
  const [projects, setProjects] = useState([])
  const [skills, setSkills] = useState([])
  const [experiences, setExperiences] = useState([])
  const [certifications, setCertifications] = useState([])
  const [socialLinks, setSocialLinks] = useState(null)
  const [resumeUrl, setResumeUrl] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [s, p, sk, e, c, sl, r] = await Promise.all([
          getSiteSettings(),
          getProjects(),
          getSkills(),
          getExperiences(),
          getCertifications(),
          getSocialLinks(),
          getResumeUrl(),
        ])
        setSettings(s)
        setProjects(p || [])
        setSkills(sk || [])
        setExperiences(e || [])
        setCertifications(c || [])
        setSocialLinks(sl)
        setResumeUrl(r)
      } catch (err) {
        console.error('Failed to load portfolio data:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Skeleton />

  const stats = {
    technologies: skills.length || null,
    experience: experiences.length ? `${experiences.length}+` : null,
    projects: projects.length ? `${projects.length}+` : null,
    certifications: certifications.length || null,
  }

  return (
    <div>
      <HeroSection settings={settings} resumeUrl={resumeUrl} stats={stats} />
      <AboutSection settings={settings} />
      <SkillsSection skills={skills} />
      <ExperienceSection experiences={experiences} />
      <ProjectsSection projects={projects} />
      <CertificationsSection certifications={certifications} />
      <ContactSection socialLinks={socialLinks} />
    </div>
  )
}
