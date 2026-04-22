# Tasks

## Phase 1: Project Setup ✅
- [x] Initialize Next.js 15 project with TypeScript, Tailwind, App Router, pnpm
- [x] Install shadcn/ui and init with neutral color scheme
- [x] Install Recharts, @supabase/supabase-js, @supabase/ssr
- [x] Set up `/lib/supabase/client.ts` and `/lib/supabase/server.ts`
- [x] Create `.env.local` template (`.env.local.example`)
- [x] Set up basic layout: root layout with font, global CSS, minimal reset
- [x] Commit: "chore: project scaffolding"

## Phase 2: Database & Auth ✅
- [x] Write SQL migration file: tables (expenses, categories, weight_logs, goals) + RLS policies
- [x] Provide SQL for user to run in Supabase dashboard (Claude cannot run it directly)
- [x] Seed default categories (groceries, Delivery, Amazon, Entertainment, Else, 房租) — to be inserted after first login
- [x] Build auth pages: `/login` (magic link form), `/auth/callback` route handler
- [x] Middleware to protect all routes except `/login`
- [x] Commit: "feat: supabase schema and auth"

## Phase 3: Expense Logging ✅
- [x] Page: `/expenses` — list view with category filter pills
- [x] Add-expense form (modal or sheet): name, amount, category dropdown, date picker, note
- [x] Edit & delete expense (swipe on mobile, hover button on desktop)
- [x] Category management: list, add, rename, change color, delete
- [x] Donut chart component (reusable)
- [x] CSV export (download current filtered view)
- [x] CSV import (parse, preview, confirm)
- [x] Commit: "feat: expense CRUD with charts"

## Phase 4: Weight Logging ✅
- [x] Page: `/weight` — list + line chart
- [x] Add-weight form: weight_kg (number input with 0.01 step), date, note
- [x] Edit & delete weight record
- [x] Time range toggle: 7d / 30d / 90d / all
- [x] Summary stats row: current, 7-day avg, min, max
- [x] Line chart with optional target line overlay
- [x] CSV export / import for weight logs
- [x] Commit: "feat: weight tracking"

## Phase 5: Dashboard ✅
- [x] Page: `/` (home) — 4 summary cards + 2 charts + recent list
- [x] Aggregate queries (weekly totals, monthly totals, etc.) in `/lib/queries/`
- [x] Mobile-responsive grid (stack on small screens)
- [x] Commit: "feat: dashboard"

## Phase 6: Goals ✅
- [x] Page: `/goals` — weight goal card, monthly budget card, per-category budget
- [x] Goal CRUD (set target, deadline, edit, delete)
- [x] Progress bars with color thresholds (green < 70%, amber 70–90%, red > 90%)
- [x] Integrate goal progress into dashboard cards
- [x] Commit: "feat: goals"

## Phase 7: Polish & Deploy ✅ (deploy pending user action)
- [x] Mobile navigation (bottom tab bar on phone, top tabs on desktop)
- [x] Loading states, error states, empty states for all pages
- [x] Favicon and PWA manifest (installable on phone home screen)
- [ ] Deploy to Vercel, set env vars, verify  ← user action required
- [x] Commit: "chore: polish"
