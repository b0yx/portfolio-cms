import { useState } from 'react'
import { Send, Mail, Linkedin, Github, MessageCircle, Globe, Loader2, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'

function ContactLink({ href, icon: Icon, label, value }) {
  if (!value) return null
  const display = value.replace(/^https?:\/\//, '').replace(/\/$/, '')
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-4 px-5 py-4 rounded-xl border border-surface-200 dark:border-surface-800 hover:border-surface-300 dark:hover:border-surface-700 hover:-translate-y-0.5 transition-all duration-200 group"
    >
      <div className="shrink-0 h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-colors">
        <Icon size={18} className="text-primary-600 dark:text-primary-400" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-surface-500 dark:text-surface-400">{label}</p>
        <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate">{display}</p>
      </div>
    </a>
  )
}

export default function ContactSection({ socialLinks }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    const { error: insertError } = await supabase.from('contact_messages').insert({
      name: form.name,
      email: form.email,
      message: form.message,
    })
    setSending(false)
    if (insertError) {
      setError('Failed to send. Please try again.')
      return
    }
    setSubmitted(true)
  }

  return (
    <section id="contact" className="border-t border-surface-200 dark:border-surface-800 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-medium text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-3">
            Contact
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-surface-900 dark:text-surface-50">
            Let&apos;s Work Together
          </h2>
          <p className="mt-3 text-surface-500 dark:text-surface-400 max-w-xl">
            Have a project, question, or opportunity? I&apos;d love to hear from you.
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-8 max-w-4xl">
          {submitted ? (
            <div className="md:col-span-3 flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-surface-200 dark:border-surface-800">
              <div className="w-14 h-14 rounded-2xl bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center mb-5">
                <CheckCircle size={28} className="text-accent-600 dark:text-accent-400" />
              </div>
              <h3 className="text-xl font-semibold text-surface-900 dark:text-surface-50">Message Sent!</h3>
              <p className="text-sm text-surface-500 dark:text-surface-400 mt-1 max-w-xs">
                Thank you for reaching out. I review every message and will get back to you soon.
              </p>
              <button
                onClick={() => { setSubmitted(false); setForm({ name: '', email: '', message: '' }) }}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-surface-300 dark:border-surface-700 text-sm font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="md:col-span-3 space-y-5">
              {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3.5 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Name</label>
                <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} className="block w-full rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-850 px-4 py-2.5 text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/15 transition-all" placeholder="Your name" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Email</label>
                <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} className="block w-full rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-850 px-4 py-2.5 text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/15 transition-all" placeholder="your@email.com" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Message</label>
                <textarea id="message" name="message" required value={form.message} onChange={handleChange} className="block w-full rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-850 px-4 py-2.5 text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/15 transition-all min-h-[140px] resize-y" placeholder="Tell me about your project or question..." rows={5} />
              </div>
              <button type="submit" disabled={sending} className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm disabled:opacity-50">
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}

          <div className="md:col-span-2 space-y-3">
            <p className="text-sm font-medium text-surface-500 dark:text-surface-400 mb-4">Find me on</p>
            <ContactLink href={socialLinks?.email ? `mailto:${socialLinks.email}` : null} icon={Mail} label="Email" value={socialLinks?.email} />
            <ContactLink href={socialLinks?.linkedin_url} icon={Linkedin} label="LinkedIn" value={socialLinks?.linkedin_url} />
            <ContactLink href={socialLinks?.github_url} icon={Github} label="GitHub" value={socialLinks?.github_url} />
            <ContactLink href={socialLinks?.whatsapp} icon={MessageCircle} label="WhatsApp" value={socialLinks?.whatsapp} />
            {socialLinks?.website && (
              <ContactLink href={socialLinks.website} icon={Globe} label="Website" value={socialLinks.website} />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
