# Claude Code Instructions for This Project

## Project Context
See PRD.md for product requirements. This is a personal tracker app built as a learning project and daily-use tool.

## Tech Stack (FIXED — do not change)
- Next.js 15 with App Router
- TypeScript (strict mode)
- Tailwind CSS
- shadcn/ui components (install on-demand with `npx shadcn@latest add [component]`)
- Recharts for data visualization
- Supabase for database, auth, and API
- Package manager: pnpm

## Code Style
- Prefer functional components with hooks (no class components)
- Use Server Components by default; mark `"use client"` only when needed (interactivity, hooks, browser APIs)
- Use `async/await`, avoid `.then()` chains
- Type everything — no `any` unless absolutely necessary
- File naming: `kebab-case.tsx` for components, `PascalCase` for component exports
- Keep components under 200 lines; extract sub-components when larger

## UI Design Principles
- Instagram-style minimalism: white bg, 0.5px borders, 8–12px radius, generous whitespace
- Only two font weights: 400 and 500 (no 600/700)
- Sentence case everywhere (no Title Case, no ALL CAPS)
- Category tags: pill-shaped (rounded-full), soft pastel backgrounds, darker text of same color family
- Colors for categories match the user's Notion setup:
  - groceries: amber (#BA7517 / bg #FAEEDA)
  - Delivery: gray (#888780 / bg #D3D1C7)
  - Amazon: blue (#378ADD / bg #B5D4F4)
  - Entertainment: coral (#D85A30 / bg #F5C4B3)
  - Else: teal (#1D9E75 / bg #9FE1CB)
  - 房租: purple (#7F77DD / bg #CECBF6)

## Data Layer Rules
- All Supabase queries go through `/lib/supabase/` helpers — never inline in components
- Use Supabase RLS (Row Level Security) — every table has `user_id` column and policy "user can only access own rows"
- Client-side: use `@supabase/ssr` package for Next.js integration
- Never expose `service_role` key to the client

## Environment Variables
Required in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never commit `.env.local`. Add to `.gitignore`.

## Commit Conventions
- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`
- One logical change per commit
- Commit after each completed task in TASKS.md

## Workflow
1. Before starting a new task, read TASKS.md to see what's next
2. Mark tasks complete in TASKS.md as you finish them
3. After finishing a phase, STOP and ask user to review before moving to next phase
4. Run `pnpm build` before declaring any task done — fix any type errors

## What NOT to Do
- Don't add features not in PRD.md without asking
- Don't switch tech stacks
- Don't commit `.env.local` or any secrets
- Don't use `any` type to bypass TypeScript errors
- Don't write tests for this project (solo, fast iteration — skip tests for now)
- Don't create README boilerplate — keep root clean
