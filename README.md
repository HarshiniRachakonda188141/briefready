BriefReady — MeetAndHack Round 2 (Final Round)

Team: Blind Merge (Solo Member: Rachakonda Harshini)

Live Demo: https://briefready-zd97.vercel.app/

GitHub Repo: https://github.com/HarshiniRachakonda188141/briefready

What It Does

BriefReady turns vague, messy client or project messages (for websites, mobile apps, or college projects) into a structured, editable project brief in seconds.

Core rule — “No quote, no Confirmed”: AI suggests structured points, but deterministic application code decides what counts as Confirmed. If an exact quote is not found in the original message, the point is dropped. Vague words (such as “ASAP”, “modern”, “maybe”, or “don’t”) are flagged as Unclear instead of being guessed.

Features

Single-screen analyzer with 3 one-click sample buttons (Bakery website, food-ordering app, Telugu-English college fest site)

Separates 7 key project decisions into Confirmed, Unclear, and Missing with exact supporting quotes and reasons

Up to 5 follow-up client questions with Copy questions and Copy Brief buttons

Editable brief fields, Re-check after a client reply, and PDF download

Server-side privacy masking for emails and Indian mobile numbers before sending text to Gemini

Graceful error handling with fallback model support and a manual 7-question checklist if AI is unavailable

How to Test (Takes 30 Seconds)

Open the live demo link: https://briefready-zd97.vercel.app/

Click Try: Bakery website (or paste your own request of 10–3,000 characters).

Review the Confirmed, Unclear, and Missing columns, then try Copy Brief, Copy questions, or Re-check.

Project Structure

app/page.tsx — Single-screen interface (paste, samples, results, edit, copy, re-check, PDF download)

app/api/analyze/route.ts — Server route that validates input with Zod, masks contacts, calls Gemini safely with fallback model handling, and returns clean error messages

lib/rules.ts — Core rules for quote verification, vague/negation flagging, and the 7 required project decisions

.env.example / .gitignore — Ensures API keys are never committed to GitHub

Run Locally

Requires Node.js (LTS) and a free Gemini API key from aistudio.google.com.

git clone https://github.com/HarshiniRachakonda188141/briefready.git
cd briefready
npm install
cp .env.example .env.local   # On Windows CMD: copy .env.example .env.local


Open .env.local and add your key:

GEMINI_API_KEY=your_key_here


(Optional: if you hit a model error, set GEMINI_MODEL=gemini-2.0-flash-lite or another available model from Google AI Studio.)

Start the app:

npm run dev


Open http://localhost:3000 in your browser.

Known Limitations

Masks emails and Indian mobile numbers only.

Quotes may occasionally land under an adjacent heading.

Basic Telugu/Hindi vague-word list only.

Old vague lines can remain after a client reply re-check.

No login, database, or server-side rate limiting (free AI limits apply).

AI Disclosure

Claude was used to assist in generating the initial code structure and draft documentation. The initial AI-generated drafts were created shortly before 10:00 AM IST on 31 December 2026. All code was reviewed, tested locally with a real Gemini API key, pushed to GitHub after the Round 2 opening window, and deployed to Vercel by Team Blind Merge.
