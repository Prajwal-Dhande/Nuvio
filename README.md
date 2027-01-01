# Nuvio

> One workspace for your team and AI.

Nuvio is a Notion-style, offline-capable **Progressive Web App (PWA)** built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Zustand** (`localStorage` persistence). It combines docs, databases, calendars, meetings, habit tracking, focus timers, team task collaboration, multi-member task group chats, and an Admin & Operations console — with seamless **Light & Dark mode**.

## Routes
- `/` — Public landing page (hero, interactive Q4 Dashboard preview, `Plans and features` INR `₹` comparison table, 18-question FAQ accordion, editorial footer, Light/Dark toggle)
- `/login` — Dual login portals (**Team Member Login** and **Admin Login**)
- `/workspace` — Full workspace shell with persistent navigation, `Ctrl+K` universal search, `Ctrl+J` Nuvio AI drawer, notifications, and Free/Premium freemium switcher
- `/offline` — PWA offline fallback page

## Core Modules
- **Home Dashboard** — Dynamic greeting, `Recently visited` cards, `Upcoming events`, `My tasks` (`All | Today | Upcoming`)
- **Block Editor** — Cover banner, callouts, checklists with progress bar, inline code badges, `/` slash command menu, `.md` Markdown export
- **Nuvio AI Chat** — Context-aware assistant referencing workspace docs/tasks/meetings with source pills & syntax-highlighted code blocks
- **Library** — `All Pages`, `Table`, drag-and-drop `Board`, `Templates`, `Archive`, column `Properties` toggle
- **Calendar & Events** — Mini month picker, `Day | 5-Day Week | Week | Month` views, `Event Details` panel (bottom sheet on mobile)
- **Shared Collaboration** — Notice callout, inline highlighted comment thread with emoji reactions, `Share this page` popover
- **Meetings & Notetaker** — Split-pane `AI Summary`, dynamic `Action Items`, live transcript timer, waveform visualizer, search filter
- **Focus & Habits** — `Habits` (`H`), `Analytics` heatmap (`A`), `Goals` (`G`), Pomodoro `Timer` (`T`), Level/XP progression, reminders
- **Tasks & Projects Hub** — Multi-assignee (1–5 members) tasks, `Kanban | List | Table | Calendar`, subtasks, recurring schedules, local file attachments, AI task generator
- **Task Group Chats** — Dedicated multi-member chat rooms per task, voice notes (Premium), AI thread summaries (Premium), `Send as` demo tester, flag/resolve/delete
- **Admin & Operations** — Add/Remove team members globally, assign tasks to 1–5 members (auto-creates group chat), oversee all group chats, smart workload auto-rebalancing, deadline risk prediction, WhatsApp automation rules, workflow builder
- **Freemium Gating** — Toggle instantly between **Free Plan** (includes subtle bottom banner ad) and **Premium Plan** (`₹799/seat/mo` demo unlock)

## Local Development
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build
```bash
npm run typecheck
npm run build
npm run start
```

## Notes
- Current persistence uses browser `localStorage` (`nuvio-workspace-v1`) with JSON backup/restore via the **Guest mode → Save my progress** modal.
- Demo Admin login on `/login`: `admin@nuvio.app` / `admin123`.
