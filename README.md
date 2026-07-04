# Discovery Tracker

**AI-powered discovery document collection for family-law matters.** Discovery Tracker helps divorce clients gather the right documents while giving paralegals full visibility, one-click review, and AI assistance — turning a stressful, email-driven scramble into a clear, guided checklist.

> Built ~95% with [Claude Code](https://claude.com/claude-code) under human product direction — architecture, design decisions, and product scope were human-led; the implementation was largely AI-authored and human-reviewed.

---

## The two personas

| | **Client** | **Paralegal** |
|---|---|---|
| **Goal** | Provide every requested document without the legal jargon | Collect and verify discovery across many matters |
| **Lives in** | `/client` — Client Portal | `/dashboard` — Paralegal Dashboard |
| **Does** | Uploads files, tracks progress, asks the AI "why is this needed?" | Approves / requests fixes / rejects, drafts AI reminders |

---

## Features

- **Client checklist** — documents grouped by category with a live progress ring, per-status badges (Missing, Uploaded, Needs Fix, Approved, Rejected), and a 100%-complete celebration.
- **Document upload** — drag-and-drop with type/size validation, image/PDF preview, progress and success states; re-upload flow for "Needs Fix" items.
- **Ask AI** — a streaming, per-document chat (Gemini) that answers in plain language, stays reassuring, and defers legal questions to the attorney. Conversations persist and resume.
- **Paralegal review** — approve, request a fix, or reject inline; fix/reject open a note modal (Warning / Danger accents) that's shown back to the client.
- **AI reminder generator** — drafts a warm, deadline-aware reminder naming each outstanding document; regenerate, copy, and save (sending is mocked).
- **Streaming dashboard** — metrics, requests table, activity feed, and matter reminders each stream in behind skeletons.
- **Polish** — loading/empty/error states, responsive mobile layout (bottom nav, cards, full-screen chat), and an accessibility pass.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Auth & DB | Supabase (Auth, Postgres, Storage) via `@supabase/ssr` |
| AI | Gemini `gemini-2.5-flash` via the Vercel AI SDK (`ai` + `@ai-sdk/google`), streaming |
| Animation | Framer Motion |
| Icons / Fonts | Lucide · `next/font` (self-hosted Inter) |
| Hosting | Vercel |

---

## Local setup

### 1. Prerequisites
- Node 18+ and npm
- A [Supabase](https://supabase.com) project
- A [Google AI Studio](https://aistudio.google.com/app/apikey) API key (for Gemini)

### 2. Environment variables
Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
GOOGLE_GENERATIVE_AI_API_KEY=<your-gemini-key>
```

### 3. Database
In the Supabase dashboard → **SQL Editor**, paste and run **`supabase/setup.sql`**. It's idempotent (drops, recreates, and reseeds) — safe to re-run. It creates the schema, seeds 5 demo clients / matters / document requests, and provisions the storage bucket + policies.

### 4. Storage bucket
`setup.sql` creates a public bucket named **`documents`**. If it isn't there, create it manually: **Storage → New bucket → name `documents`, Public**. Uploads fail without it.

### 5. Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (must pass with zero errors)
```

---

## Demo flow

The product loops through three roles — walk it end to end:

1. **Client uploads** — open **`/client`**, pick a client, and on a *Missing* or *Needs Fix* card click **Upload**. Drag in a PDF/image → it validates, previews, uploads, and the badge flips to **Uploaded**. Stuck? Click **Ask AI** and ask "why do you need this?" — the answer streams in.
2. **Paralegal reviews** — open **`/dashboard`**. The uploaded document sits under "Awaiting review." **Approve** it, or choose **Needs Fix** / **Reject** and write a note in the modal — the note is shown back to the client on their card.
3. **AI reminder** — in **Matters & reminders**, click **Generate reminder** for a client with outstanding documents. Gemini drafts a warm, deadline-aware message naming each missing item; **Regenerate**, **Copy**, or **Save** it (it appears under the matter and in the activity feed).
4. **Completion** — approve every document for a matter and the client portal shows the **100% celebration**.

---

## Scope notes

Mocked realistically (intentionally out of scope): OCR, real email delivery, payments, and multi-tenancy. Authentication is real (Supabase email/password + Google OAuth); Supabase issues and manages the JWTs.
