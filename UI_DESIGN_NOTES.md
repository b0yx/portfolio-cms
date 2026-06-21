# UI Design Notes — Portfolio CMS

## Design Philosophy

The design follows a **clean SaaS dashboard aesthetic** inspired by Linear, Vercel, and Supabase. The goal is to look professional, modern, and recruiter-friendly — not like a generic template or AI-generated website.

## Color System

A single blue-primary color system with a gray-based neutral palette:

- **Primary:** Blue (#2563eb) — used for CTAs, links, active states
- **Accent:** Green (#16a34a) — used for success states, badges
- **Surface:** Ranges from white (50) to near-black (950)
- **Semantic:** Red (errors/danger), Yellow (warnings/drafts)

No gradients, no glassmorphism, no random colors.

## Typography

- **Headings:** Inter Bold (600-700 weight)
- **Body:** Inter Regular (400 weight)
- **Code/Mono:** JetBrains Mono
- **Scale:** Fluid type scale using Tailwind's defaults
- **Line height:** Comfortable (1.5-1.75 for body text)

## Spacing & Layout

- Consistent 4px grid system (Tailwind defaults)
- Card padding: 24px (p-6)
- Section spacing: 64px (py-16)
- Max content width: 1280px (max-w-6xl + px-8)
- Clean vertical rhythm with consistent gaps

## Component Patterns

### Cards
- Border: 1px solid surface-200/800
- Border radius: 12px (rounded-xl)
- Shadow: sm (subtle), hover: md
- White/surface-900 background

### Buttons
- Border radius: 8px (rounded-lg)
- Padding: 10px 16px (px-4 py-2.5)
- Font size: 14px (text-sm)
- Variants: Primary (filled), Secondary (outlined), Ghost (transparent), Danger (red)

### Forms
- Input height: 40px (py-2.5)
- Border radius: 8px (rounded-lg)
- Focus ring: primary-500 with 20% opacity
- Labels above inputs, 14px font weight 500

### Badges
- Border radius: 9999px (rounded-full)
- Padding: 2px 10px (px-2.5 py-0.5)
- Color-coded: green (success/published), yellow (draft/warning), red (error), blue (info), gray (neutral)

### Tables
- Clean border-separated rows
- Hover state on rows
- Proper text alignment (left text, right numbers/actions)
- Responsive overflow scroll on mobile

## Dark Mode

- Implemented via CSS custom properties and Tailwind `dark:` variants
- Toggle persists to localStorage
- Respects prefers-color-scheme by default
- All 32 components support both themes

## Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px)
- Navigation collapses to hamburger menu on mobile
- Dashboard sidebar collapses to icon-only on smaller screens
- Tables scroll horizontally on mobile
- Grids: 1 col (mobile) → 2 col (tablet) → 3 col (desktop)

## Accessibility

- Proper heading hierarchy (h1 → h2 → h3)
- ARIA labels on icon buttons
- Focus rings on interactive elements
- Color contrast meets WCAG AA standards
- Form inputs linked to labels
- Alt text on images

## What Makes This NOT AI-Generated

1. **Restrained color palette** — no gradients, no glass, no blurs
2. **Consistent spacing** — every element follows the same rhythm
3. **Real component hierarchy** — proper heading levels, semantic HTML
4. **Professional forms** — proper labeling, validation, error states
5. **Meaningful empty states** — not just "No data found"
6. **Skeleton loading** — not spinners everywhere
7. **Dashboard patterns** — match real SaaS tools, not templates
