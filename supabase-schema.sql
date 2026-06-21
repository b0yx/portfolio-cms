-- ============================================================
-- Khalid Al-Absi Portfolio CMS - Supabase Schema
-- ============================================================

-- 1. PROFILES
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  job_title TEXT,
  headline TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can insert/update profiles"
  ON profiles FOR ALL USING (auth.role() = 'authenticated');

-- 2. PROJECTS
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT,
  full_case_study TEXT,
  problem TEXT,
  solution TEXT,
  technologies TEXT[] DEFAULT '{}',
  category TEXT,
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'in_progress', 'completed', 'production')),
  github_url TEXT,
  live_url TEXT,
  cover_image TEXT,
  is_published BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  display_order INT DEFAULT 0,
  views INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_projects_published ON projects(is_published);
CREATE INDEX idx_projects_featured ON projects(is_featured);
CREATE INDEX idx_projects_order ON projects(display_order);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published projects are viewable by everyone"
  ON projects FOR SELECT USING (is_published = true OR auth.role() = 'authenticated');

CREATE POLICY "Only authenticated users can insert/update/delete projects"
  ON projects FOR ALL USING (auth.role() = 'authenticated');

-- 3. PROJECT IMAGES
CREATE TABLE project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_project_images_project ON project_images(project_id);

ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project images viewable by everyone"
  ON project_images FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage project images"
  ON project_images FOR ALL USING (auth.role() = 'authenticated');

-- 4. EXPERIENCES
CREATE TABLE experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN DEFAULT false,
  description TEXT,
  technologies TEXT[] DEFAULT '{}',
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_experiences_order ON experiences(display_order);

ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Experiences viewable by everyone"
  ON experiences FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage experiences"
  ON experiences FOR ALL USING (auth.role() = 'authenticated');

-- 5. SKILLS
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Other',
  level INT NOT NULL DEFAULT 3 CHECK (level >= 1 AND level <= 5),
  icon TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_skills_category ON skills(category);
CREATE INDEX idx_skills_order ON skills(display_order);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Skills viewable by everyone"
  ON skills FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage skills"
  ON skills FOR ALL USING (auth.role() = 'authenticated');

-- 6. CERTIFICATIONS
CREATE TABLE certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issue_date DATE NOT NULL,
  credential_url TEXT,
  certificate_image TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_certifications_order ON certifications(display_order);

ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Certifications viewable by everyone"
  ON certifications FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage certifications"
  ON certifications FOR ALL USING (auth.role() = 'authenticated');

-- 7. SOCIAL LINKS
CREATE TABLE social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  linkedin_url TEXT,
  github_url TEXT,
  email TEXT,
  whatsapp TEXT,
  website TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Social links viewable by everyone"
  ON social_links FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage social links"
  ON social_links FOR ALL USING (auth.role() = 'authenticated');

-- 8. RESUME FILES
CREATE TABLE resume_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_url TEXT NOT NULL,
  file_name TEXT,
  file_size INT,
  is_active BOOLEAN DEFAULT true,
  download_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE resume_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Resume files viewable by everyone"
  ON resume_files FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage resume files"
  ON resume_files FOR ALL USING (auth.role() = 'authenticated');

-- 9. SITE SETTINGS
CREATE TABLE site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT DEFAULT 'Khalid Al-Absi',
  job_title TEXT DEFAULT 'ERP Developer',
  short_headline TEXT DEFAULT 'Building scalable ERP solutions & full-stack applications',
  about_text TEXT,
  profile_photo TEXT,
  seo_title TEXT DEFAULT 'Khalid Al-Absi - Portfolio',
  seo_description TEXT DEFAULT 'Portfolio of Khalid Al-Absi',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site settings viewable by everyone"
  ON site_settings FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can manage site settings"
  ON site_settings FOR ALL USING (auth.role() = 'authenticated');

-- 10. ANALYTICS EVENTS (optional - for tracking page views)
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  page_path TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_created_at ON analytics_events(created_at);

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only authenticated users can view analytics"
  ON analytics_events FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Anyone can insert analytics events"
  ON analytics_events FOR INSERT WITH CHECK (true);

-- 11. CONTACT MESSAGES
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert contact messages"
  ON contact_messages FOR INSERT WITH CHECK (true);

CREATE POLICY "Only authenticated users can view contact messages"
  ON contact_messages FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('certificates', 'certificates', true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SEED DATA
-- ============================================================

INSERT INTO site_settings (full_name, job_title, short_headline, about_text, seo_title, seo_description)
VALUES (
  'Khalid Al-Absi',
  'ERP Developer',
  'Building scalable ERP solutions & full-stack applications',
  'Experienced ERP Developer specializing in ERPNext, Frappe, and full-stack development. Passionate about building efficient business solutions that automate workflows and drive growth.',
  'Khalid Al-Absi - Portfolio',
  'Portfolio of Khalid Al-Absi - ERP Developer & Full Stack Engineer'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO social_links (linkedin_url, github_url, email)
VALUES (
  'https://linkedin.com/in/khalidalabsi',
  'https://github.com/khalidalabsi',
  'khalid@example.com'
)
ON CONFLICT (id) DO NOTHING;
