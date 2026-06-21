import { supabase } from './supabase'

export async function getProfile() {
  const { data } = await supabase.from('profiles').select('*').single()
  return data
}

export async function getProjects(featuredOnly = false) {
  let query = supabase
    .from('projects')
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true })

  if (featuredOnly) {
    query = query.eq('is_featured', true)
  }

  const { data } = await query
  return data || []
}

export async function getProject(slug) {
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (data) {
    const { data: images } = await supabase
      .from('project_images')
      .select('*')
      .eq('project_id', data.id)
      .order('display_order')
    data.images = images || []
  }

  return data
}

export async function getExperiences() {
  const { data } = await supabase
    .from('experiences')
    .select('*')
    .order('display_order', { ascending: true })
  return data || []
}

export async function getSkills() {
  const { data } = await supabase
    .from('skills')
    .select('*')
    .order('display_order', { ascending: true })
  return data || []
}

export async function getCertifications() {
  const { data } = await supabase
    .from('certifications')
    .select('*')
    .order('display_order', { ascending: true })
  return data || []
}

export async function getSocialLinks() {
  const { data } = await supabase.from('social_links').select('*').single()
  return data
}

export async function getSiteSettings() {
  const { data } = await supabase.from('site_settings').select('*').single()
  return data
}

export async function getResumeUrl() {
  const { data } = await supabase
    .from('resume_files')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (data?.file_url) {
    const { data: { publicUrl } } = supabase.storage
      .from('resumes')
      .getPublicUrl(data.file_url)
    return { ...data, public_url: publicUrl }
  }
  return null
}
