import { useState, useEffect } from 'react'
import { Mail, MapPin, Linkedin, Github, MessageCircle, Globe, Send, Loader2 } from 'lucide-react'
import { getSocialLinks } from '../../lib/api'
import { supabase } from '../../lib/supabase'

function ContactLink({ href, icon: Icon, label, value }) {
  if (!value) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-lg bg-surface-50 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors group"
    >
      <div className="h-9 w-9 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-colors">
        <Icon size={18} className="text-primary-600 dark:text-primary-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-surface-500 dark:text-surface-400">{label}</p>
        <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate">
          {value}
        </p>
      </div>
    </a>
  )
}

export default function Contact() {
  const [socialLinks, setSocialLinks] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await getSocialLinks()
        setSocialLinks(data)
      } catch (err) {
        console.error('Failed to load social links:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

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
      setError('Failed to send message. Please try again.')
      return
    }
    setSubmitted(true)
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="animate-pulse">
          <div className="h-8 w-40 rounded bg-surface-200 dark:bg-surface-800 mb-2" />
          <div className="h-4 w-64 rounded bg-surface-200 dark:bg-surface-800 mb-10" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="h-10 w-full rounded-lg bg-surface-200 dark:bg-surface-800" />
              <div className="h-10 w-full rounded-lg bg-surface-200 dark:bg-surface-800" />
              <div className="h-32 w-full rounded-lg bg-surface-200 dark:bg-surface-800" />
            </div>
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-14 w-full rounded-lg bg-surface-200 dark:bg-surface-800" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <h1 className="section-heading">Get in Touch</h1>
        <p className="section-subheading">Have a question or want to work together?</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Contact Form */}
        {submitted ? (
          <div className="card flex flex-col items-center justify-center text-center py-12">
            <div className="h-12 w-12 rounded-full bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center mb-4">
              <Send size={24} className="text-accent-600 dark:text-accent-400" />
            </div>
            <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-50">
              Message Sent!
            </h3>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
              Thank you for reaching out. I will get back to you soon.
            </p>
            <button
              onClick={() => { setSubmitted(false); setForm({ name: '', email: '', message: '' }) }}
              className="btn-secondary mt-4"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="name" className="label">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                className="input"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                className="input"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label htmlFor="message" className="label">Message</label>
              <textarea
                id="message"
                name="message"
                required
                value={form.message}
                onChange={handleChange}
                className="textarea"
                placeholder="Your message..."
                rows={5}
              />
            </div>
            <button type="submit" disabled={sending} className="btn-primary w-full">
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}

        {/* Contact Info */}
        <div className="space-y-3">
          <ContactLink
            href={socialLinks?.email ? `mailto:${socialLinks.email}` : null}
            icon={Mail}
            label="Email"
            value={socialLinks?.email}
          />
          <ContactLink
            href={socialLinks?.linkedin_url}
            icon={Linkedin}
            label="LinkedIn"
            value={socialLinks?.linkedin_url?.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          />
          <ContactLink
            href={socialLinks?.github_url}
            icon={Github}
            label="GitHub"
            value={socialLinks?.github_url?.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          />
          <ContactLink
            href={socialLinks?.whatsapp}
            icon={MessageCircle}
            label="WhatsApp"
            value={socialLinks?.whatsapp?.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          />
          {socialLinks?.website && (
            <ContactLink
              href={socialLinks.website}
              icon={Globe}
              label="Website"
              value={socialLinks.website?.replace(/^https?:\/\//, '').replace(/\/$/, '')}
            />
          )}
        </div>
      </div>
    </div>
  )
}
