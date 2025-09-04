# Keep Clone

A Google Keep inspired note-taking web app built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand (local persisted store) and optional Supabase backend.

## Features (MVP Implemented Locally)
- Create simple text notes (title + body)
- Responsive masonry-ish layout using CSS columns
- Light/Dark theme with persistence
- Local persistence via `zustand` + `localStorage`

## Planned / Next Steps
- Pin / Archive / Delete (soft) / Restore
- Labels & search filter
- Color-coded notes
- Checklist notes (list items)
- Image & drawing attachments (Supabase storage)
- Auth (Supabase) & multi-device sync
- Drag re-order & better masonry
- Keyboard shortcuts ("/" focus search, `p` pin, etc.)

## Tech Choices
| Area | Choice | Reason |
|------|--------|--------|
| Framework | Next.js App Router | File-based routing, server actions potential |
| Styling | Tailwind CSS | Rapid UI iteration |
| State (client) | Zustand | Minimal & ergonomic |
| Persistence | localStorage (MVP) | Instant offline MVP |
| Backend (optional) | Supabase | Auth + storage + realtime |

## Running Locally
Install deps and start dev server.

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## Using Supabase (Future)
1. Create project in Supabase.
2. Add anon + service keys to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```
3. Replace local store logic with server sync (planned).

## License
MIT
