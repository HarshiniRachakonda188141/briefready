# BriefReady

Paste a client's request for a website, app or college project and get an editable brief that separates **Confirmed**, **Unclear** and **Missing** details, with questions to ask.

**Live demo:** ADD_YOUR_VERCEL_LINK

## Test it in 3 steps
1. Open the link and click **Try an example**.
2. Check the Confirmed, Missing / unclear and Questions columns.
3. Edit any field, then click **Copy Brief**.

## How it works
Browser → `/api/analyze` (hides emails and mobile numbers) → Gemini → rule checks (`lib/rules.ts`) → editable brief.

The AI only picks quotes. Code drops any quote that is not in the message, marks vague or hedged wording as Unclear, and marks the rest of the seven decisions as Missing. The brief uses the client's words or yours.

## Stack
Next.js, TypeScript, Tailwind CSS, Zod, Gemini API, Vercel. No database, no login.

## Run locally
```
npm install
cp .env.example .env.local   # add your Gemini key
npm run dev
```

## Known limits
- A real quote can still be filed under the wrong decision. Check before sending.
- Only emails and Indian mobile numbers are masked.
- The free Gemini tier has rate limits and may use submitted text.

## AI disclosure
The code and documents were generated with help from Claude (Anthropic). The first code draft was generated on 31 Dec 2026 at about 9:43 AM IST, shortly before the 10:00 AM build window opened. The upgraded version was also generated before 10:00 AM IST. Gemini runs inside the product.
