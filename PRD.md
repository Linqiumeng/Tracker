# Tracker — Personal Expense & Weight Tracker

## Product Goal
A personal data tracking app for two use cases:
1. Daily expense logging (with custom categories, date, charts)
2. Body weight logging (with trend visualization)

Single user (me), cloud-synced across phone and desktop.

## Core Features (MVP)

### Expenses
- Add / edit / delete expense records (name, amount, category, date, optional note)
- Custom categories with colors (e.g., groceries, Delivery, Amazon, Entertainment, Else, 房租)
- Filter by category and date range
- Donut chart of category breakdown for selected period
- CSV import / export

### Weight
- Add / edit / delete weight records (weight_kg, date, optional note)
- Line chart of weight over time
- Time range filter: 7d / 30d / 90d / all
- Summary stats: current, 7-day avg, min, max, change vs last week

### Dashboard
- 4 summary cards: weekly expense total, monthly budget progress, current weight, 30-day weight change
- Donut chart: this week's expense breakdown
- Line chart: last 30 days of weight
- Recent expense records (last 5-6 items)

### Goals
- Weight goal: target weight, deadline, progress bar
- Monthly budget: total + per-category budget with progress bars
- Visual warning when approaching limits

## Non-Functional
- Clean minimal Instagram-style UI (lots of whitespace, thin borders, pill-shaped tags)
- Mobile-responsive (phone + desktop both)
- Fast load (static-first where possible)
- Single-user auth (email magic link)
- Data must persist across devices

## Out of Scope (for now)
- Multi-user / social features
- Bank account integrations
- Receipt OCR
- Push notifications

## Tech Stack
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Recharts for charts
- Supabase (Postgres + Auth + REST)
- Deployed on Vercel
