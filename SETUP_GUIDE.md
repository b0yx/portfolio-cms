# Setup Guide — Portfolio CMS

## Prerequisites

- Node.js 18+
- npm 9+
- Supabase account (free tier works)

## 1. Local Development Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app runs at `http://localhost:3000`.

## 2. Supabase Project Setup

### Create a Supabase project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in project details
4. Wait for the database to provision (~2 minutes)

### Run the schema
1. Go to **SQL Editor** in the Supabase dashboard
2. Open the `supabase-schema.sql` file from this project
3. Copy the entire contents
4. Paste into the SQL Editor
5. Click **Run** — this creates all tables, indexes, RLS policies, storage buckets, and seed data

### Configure Authentication
1. Go to **Authentication → Providers**
2. Ensure **Email** provider is enabled
3. Disable "Confirm email" for development (or keep it on for production)

### Create an admin user
1. Go to **Authentication → Users**
2. Click **Add User**
3. Enter email and password (e.g., `admin@example.com` / `password123`)
4. Click **Create user**

### Get API credentials
1. Go to **Project Settings → API**
2. Copy the **Project URL** and **anon public key**
3. Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Configure Storage (for resume uploads)
1. Go to **Storage** in the dashboard
2. The schema script already creates the `resumes`, `project-images`, and `certificates` buckets
3. Verify they exist in **Storage → Buckets**

## 3. Running the App

```bash
# Start the dev server
npm run dev

# Open in browser
open http://localhost:3000
```

## 4. Accessing the Admin Dashboard

1. Navigate to `/admin/login`
2. Sign in with the admin credentials you created in Supabase
3. Start adding your projects, experience, skills, and certifications

## 5. Building for Production

```bash
npm run build
```

The output will be in the `dist/` directory, ready to deploy to any static hosting provider (Vercel, Netlify, Cloudflare Pages, etc.).

## 6. Deploying

### Option A: Vercel
1. Push to GitHub
2. Import repo to Vercel
3. Set environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
4. Deploy

### Option B: Netlify
1. Push to GitHub
2. Import repo to Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Set environment variables
6. Deploy
