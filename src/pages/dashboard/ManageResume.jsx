import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { FileText, Upload, Download, Trash2, Loader2, CheckCircle } from 'lucide-react'

export default function ManageResume() {
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const fetchResume = async () => {
    const { data } = await supabase.from('resume_files').select('*').limit(1)
    if (data && data.length > 0) {
      setResume(data[0])
    }
    setLoading(false)
  }

  useEffect(() => { fetchResume() }, [])

  const uploadFile = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      setMessage('Please upload a PDF file.')
      return
    }

    setUploading(true)
    setMessage('')

    const fileName = `resume_${Date.now()}.pdf`
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(fileName, file)

    if (uploadError) {
      setMessage('Upload failed: ' + uploadError.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('resumes')
      .getPublicUrl(fileName)

    const resumeData = {
      file_url: fileName,
      file_name: file.name,
      file_size: file.size,
      is_active: true,
    }

    const { data: existing } = await supabase.from('resume_files').select('id').limit(1)
    if (existing && existing.length > 0) {
      await supabase.from('resume_files').update(resumeData).eq('id', existing[0].id)
    } else {
      await supabase.from('resume_files').insert(resumeData)
    }

    setUploading(false)
    setMessage('Resume uploaded successfully!')
    fetchResume()
    setTimeout(() => setMessage(''), 3000)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    uploadFile(file)
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) uploadFile(file)
  }

  const formatSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="section-heading">Resume</h1>
        <p className="section-subheading">Upload and manage your resume PDF.</p>
      </div>

      {message && (
        <div className={`rounded-lg border p-3 text-sm ${
          message.includes('failed')
            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
            : 'bg-accent-50 dark:bg-accent-900/20 border-accent-200 dark:border-accent-800 text-accent-700 dark:text-accent-300'
        }`}>
          {message}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={32} className="animate-spin text-primary-600" />
        </div>
      ) : (
        <>
          {resume && (
            <div className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600">
                    <FileText size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-surface-900 dark:text-surface-50">{resume.file_name || 'Resume'}</p>
                    <p className="text-xs text-surface-500">
                      {formatSize(resume.file_size)}
                      {resume.download_count !== undefined && resume.download_count !== null && (
                        <> · {resume.download_count} downloads</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/resumes/${resume.file_url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary btn-sm"
                  >
                    <Download size={14} /> Download
                  </a>
                </div>
              </div>
            </div>
          )}

          <div
            className={`card border-2 border-dashed transition-colors ${
              dragOver
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-surface-300 dark:border-surface-700'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <div className="empty-state py-8 cursor-pointer">
              {uploading ? (
                <Loader2 size={40} className="animate-spin text-primary-600 mb-4" />
              ) : (
                <Upload size={40} className="empty-state-icon" />
              )}
              <p className="empty-state-title">
                {uploading ? 'Uploading...' : resume ? 'Replace Resume' : 'Upload Resume'}
              </p>
              <p className="empty-state-text">
                {uploading ? 'Please wait...' : 'Drag and drop your PDF here, or click to browse'}
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>
        </>
      )}
    </div>
  )
}
