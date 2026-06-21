import { useState, useEffect } from 'react'
import { Award, ExternalLink, Calendar, Loader2 } from 'lucide-react'
import { getCertifications } from '../../lib/api'

function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="h-40 rounded-lg mb-4 bg-surface-200 dark:bg-surface-800" />
      <div className="h-5 w-3/4 rounded bg-surface-200 dark:bg-surface-800 mb-2" />
      <div className="h-4 w-1/2 rounded bg-surface-200 dark:bg-surface-800 mb-2" />
      <div className="h-4 w-1/3 rounded bg-surface-200 dark:bg-surface-800" />
    </div>
  )
}

export default function Certifications() {
  const [certifications, setCertifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await getCertifications()
        setCertifications(data)
      } catch (err) {
        console.error('Failed to load certifications:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-8 w-56 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-2" />
        <div className="h-4 w-64 rounded bg-surface-200 dark:bg-surface-800 animate-pulse mb-8" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <h1 className="section-heading">Certifications</h1>
        <p className="section-subheading">Professional certifications and credentials</p>
      </div>

      {certifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Award size={48} />
          </div>
          <h3 className="empty-state-title">No certifications yet</h3>
          <p className="empty-state-text">Certifications will appear here once added.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.map(cert => (
            <div key={cert.id} className="card group">
              {cert.certificate_image ? (
                <img
                  src={cert.certificate_image}
                  alt={cert.title}
                  className="w-full h-40 object-cover rounded-lg mb-4"
                />
              ) : (
                <div className="w-full h-40 rounded-lg mb-4 bg-accent-50 dark:bg-accent-900/10 flex items-center justify-center">
                  <Award size={40} className="text-accent-500" />
                </div>
              )}
              <h3 className="font-semibold text-surface-900 dark:text-surface-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {cert.title}
              </h3>
              <p className="text-sm text-surface-500 dark:text-surface-400 mt-0.5">
                {cert.issuer}
              </p>
              {cert.issue_date && (
                <p className="text-xs text-surface-400 dark:text-surface-500 mt-1.5 flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                </p>
              )}
              {cert.credential_url && (
                <a
                  href={cert.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline mt-3"
                >
                  View Credential
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
