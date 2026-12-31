# BriefReady — MeetAndHack Round 2 (Final Round)

**Team:** Blind merge  
**Live Demo:** https://briefready-zd97.vercel.app 

**GitHub Repo:** https://github.com/HarshiniRachakonda188141/briefready

## What It Does
BriefReady turns vague, messy client or project messages into a structured, ready-to-use brief in seconds. Instead of back-and-forth guessing, it separates every message into three clear columns:
- **Confirmed** — concrete requirements clearly stated in the input
- **Missing / Unclear** — vague words (e.g., "ASAP", "modern") or missing details that need clarification
- **Questions** — specific questions to ask the client before starting work

## How to Test (Takes 30 Seconds)
1. Open the live demo link above.
2. Click **`Try: Bakery website`** (or any of the built-in sample buttons) — or paste your own messy project request.
3. Review the structured output, click **`Copy Brief`** to copy the clean summary, or **`Re-check`** to test edits.

## Tech Stack & Project Structure
- **Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **AI Backend:** Google Gemini API (server-side only via Next.js API route; API key is never exposed to the browser)
- **Hosting:** Vercel

Key files:
- `app/page.tsx` — Single-screen interface (input, sample buttons, results columns, copy & re-check actions)
- `app/api/analyze/route.ts` — Server route that calls the Gemini API safely
- `lib/rules.ts` — Core rules for flagging unclear phrasing, missing details, and client questions

## Run Locally
```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
# Add your GEMINI_API_KEY in .env.local
npm run dev
