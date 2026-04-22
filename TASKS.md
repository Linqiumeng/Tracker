# Tasks

## Phase 1: Project Setup
- [ ] Initialize Next.js 15 project with TypeScript, Tailwind, App Router, pnpm
- [ ] Install shadcn/ui and init with neutral color scheme
- [ ] Install Recharts, @supabase/supabase-js, @supabase/ssr
- [ ] Set up `/lib/supabase/client.ts` and `/lib/supabase/server.ts`
- [ ] Create `.env.local` template (`.env.local.example`)
- [ ] Set up basic layout: root layout with font, global CSS, minimal reset
- [ ] Commit: "chore: project scaffolding"

## Phase 2: Database & Auth
- [ ] Write SQL migration file: tables (expenses, categories, weight_logs, goals) + RLS policies
- [ ] Provide SQL for user to run in Supabase dashboard (Claude cannot run it directly)
- [ ] Seed default categories (groceries, Delivery, Amazon, Entertainment, Else, 房租) — to be inserted after first login
- [ ] Build auth pages: `/login` (magic link form), `/auth/callback` route handler
- [ ] Middleware to protect all routes except `/login`
- [ ] Commit: "feat: supabase schema and auth"

## Phase 3: Expense Logging
- [ ] Page: `/expenses` — list view with category filter pills
- [ ] Add-expense form (modal or sheet): name, amount, category dropdown, date picker, note
- [ ] Edit & delete expense (swipe on mobile, hover button on desktop)
- [ ] Category management: list, add, rename, change color, delete
- [ ] Donut chart component (reusable)
- [ ] CSV export (download current filtered view)
- [ ] CSV import (parse, preview, confirm)
- [ ] Commit: "feat: expense CRUD with charts"

## Phase 4: Weight Logging
- [ ] Page: `/weight` — list + line chart
- [ ] Add-weight form: weight_kg (number input with 0.01 step), date, note
- [ ] Edit & delete weight record
- [ ] Time range toggle: 7d / 30d / 90d / all
- [ ] Summary stats row: current, 7-day avg, min, max
- [ ] Line chart with optional target line overlay
- [ ] CSV export / import for weight logs
- [ ] Commit: "feat: weight tracking"

## Phase 5: Dashboard
- [ ] Page: `/` (home) — 4 summary cards + 2 charts + recent list
- [ ] Aggregate queries (weekly totals, monthly totals, etc.) in `/lib/queries/`
- [ ] Mobile-responsive grid (stack on small screens)
- [ ] Commit: "feat: dashboard"

## Phase 6: Goals
- [ ] Page: `/goals` — weight goal card, monthly budget card, per-category budget
- [ ] Goal CRUD (set target, deadline, edit, delete)
- [ ] Progress bars with color thresholds (green < 70%, amber 70–90%, red > 90%)
- [ ] Integrate goal progress into dashboard cards
- [ ] Commit: "feat: goals"

## Phase 7: Polish & Deploy
- [ ] Mobile navigation (bottom tab bar on phone, top tabs on desktop)
- [ ] Loading states, error states, empty states for all pages
- [ ] Favicon and PWA manifest (installable on phone home screen)
- [ ] Deploy to Vercel, set env vars, verify
- [ ] Commit: "chore: deploy"
