# Khalid Al-Absi — Portfolio CMS

A professional personal portfolio CMS built with React + Vite + Supabase. Features an admin dashboard for managing projects, experience, skills, certifications, and site content without touching code.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6
- **Backend/Database:** Supabase (PostgreSQL, Auth, Storage)
- **Forms:** React Hook Form + Zod validation
- **Icons:** Lucide React
- **Charts:** Recharts

## Features

### Public Website
- Home page with hero, featured projects, skills, experience
- Projects listing with filtering
- Project detail pages with full case studies
- Experience timeline
- Skills grouped by category
- Certifications gallery
- Contact page
- Resume download
- Dark/light mode
- Fully responsive

### Admin Dashboard
- Secure login with Supabase Auth
- Dashboard overview with stats
- Projects CRUD (create, edit, delete, draft/publish, featured toggle)
- Experience CRUD (with current job toggle)
- Skills management (inline add/edit, category grouping)
- Certifications management
- Social links configuration
- Resume file upload (Supabase Storage)
- Site settings (profile info, SEO)
- Analytics dashboard (Recharts)
- Dark/light mode

## Getting Started

1. Clone the repo
2. Copy `.env.example` to `.env` and fill in your Supabase credentials
3. Run `npm install`
4. Run `npm run dev`
5. Open `http://localhost:3000`

## Supabase Setup

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed instructions.
