## Project Rules
- App: Discovery Tracker — AI-powered legal document collection (client portal + paralegal dashboard)
- Stack: Next.js 15 App Router, TypeScript strict, Tailwind, Supabase (DB + Storage), Vercel AI SDK
- AI provider: Gemini via @ai-sdk/google, model gemini-2.5-flash, streaming enabled. Never use Anthropic SDK.
- Design: premium SaaS feel (Linear/Stripe/Vercel). Background #FAFAFA, cards white, primary #2563EB, success #22C55E, warning #F59E0B, danger #EF4444, text gray-900, borders gray-200. Rounded-xl cards, soft shadows, generous whitespace.
- Document statuses: Missing, Uploaded, Needs Fix, Approved, Rejected — each visually distinct.
- Completed (Phase 1): Authentication — Supabase Auth (email + password and Google OAuth). Sessions are refreshed and protected routes (dashboard, /client, case detail) are guarded in `middleware.ts`; `/`, `/login`, `/signup`, `/auth/callback` are public. Sign-out lives in the sidebar. Supabase issues and manages the JWTs — never build a custom JWT system.
- Database: initialize by pasting `supabase/setup.sql` (schema + seed, combined) into the Supabase SQL Editor and running it. Idempotent — safe to re-run.
- Out of scope: OCR, real emails, payments, multi-tenancy. Mock realistically.
- Rule: never report a task complete unless `npm run build` passes with zero errors.