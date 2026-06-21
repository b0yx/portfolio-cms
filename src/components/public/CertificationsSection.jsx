import { Award, ExternalLink } from 'lucide-react'

export default function CertificationsSection({ certifications }) {
  return (
    <section id="certifications" className="border-t border-surface-200 dark:border-surface-800 py-20 lg:py-28 bg-white dark:bg-surface-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-medium text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-3">
            Certifications
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
            Professional Credentials
          </h2>
        </div>

        {certifications.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map(cert => (
              <div key={cert.id} className="group rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 p-5 hover:-translate-y-0.5 hover:shadow-md hover:border-surface-300 dark:hover:border-surface-700 transition-all duration-200">
                {cert.certificate_image ? (
                  <img src={cert.certificate_image} alt={cert.title} className="w-full aspect-video object-cover rounded-lg mb-4" />
                ) : (
                  <div className="w-full aspect-video rounded-lg mb-4 bg-accent-50 dark:bg-accent-900/10 flex items-center justify-center">
                    <Award size={36} className="text-accent-400" />
                  </div>
                )}
                <h3 className="font-semibold text-surface-900 dark:text-surface-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{cert.title}</h3>
                <p className="text-sm text-surface-500 dark:text-surface-400 mt-0.5">{cert.issuer}</p>
                {cert.issue_date && (
                  <p className="text-xs text-surface-400 dark:text-surface-500 mt-2">
                    {new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                  </p>
                )}
                {cert.credential_url && (
                  <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline mt-3">
                    Verify <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
              <Award size={28} className="text-surface-400" />
            </div>
            <p className="text-base font-semibold text-surface-700 dark:text-surface-300">No certifications yet</p>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">Certifications will appear here once added.</p>
          </div>
        )}
      </div>
    </section>
  )
}
