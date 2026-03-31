# TranscriptAI

A clean, minimal web app that fetches YouTube video transcripts and generates AI-powered summaries using Claude.

---

## What It Does

1. Paste any YouTube video URL
2. Click **Get Transcript** — the full captions appear in a scrollable box
3. Click **Short**, **Medium**, or **Long** to generate an AI summary
4. The summary appears instantly below the transcript

---

## Prerequisites

- [Node.js](https://nodejs.org/) version 18 or higher  
  *(You can check your version by running `node -v` in your terminal)*
- An [Anthropic API key](https://console.anthropic.com/settings/keys) (free to sign up)

---

## Setup (5 minutes)

### 1. Open the project folder in your terminal

```bash
cd TranscriptAI
```

### 2. Install dependencies

```bash
npm install
```

This downloads all the required packages (Next.js, React, Tailwind, etc.).

### 3. Add your Anthropic API key

Open the file called `.env.local` and replace `your_api_key_here` with your actual key:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxx
```

> **Where to get the key:** Go to [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys), sign in, and create a new key. Copy and paste it in.

### 4. Start the app

```bash
npm run dev
```

### 5. Open it in your browser

Go to **[http://localhost:3000](http://localhost:3000)**

---

## Usage Tips

- Works with standard YouTube URLs: `youtube.com/watch?v=...`, `youtu.be/...`, and `youtube.com/shorts/...`
- The video **must have captions/subtitles** enabled. Auto-generated captions work too.
- If a video has no captions, you'll see a clear error message.

---

## Project Structure

```
TranscriptAI/
├── src/
│   ├── app/
│   │   ├── page.tsx              ← Main UI page
│   │   ├── layout.tsx            ← App shell (fonts, metadata)
│   │   ├── globals.css           ← Global styles
│   │   └── api/
│   │       ├── transcript/
│   │       │   └── route.ts      ← Server: fetches YouTube captions
│   │       └── summarize/
│   │           └── route.ts      ← Server: calls Claude API
│   └── components/
│       ├── TranscriptBox.tsx     ← Scrollable transcript display
│       ├── SummaryBox.tsx        ← Summary output card
│       └── LoadingSpinner.tsx    ← Spinner for loading states
├── .env.local                    ← Your API key (never commit this!)
└── README.md
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key for Claude summarization |

---

## Deploying to Vercel (Optional)

1. Push this project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repo
3. In the Vercel dashboard, go to **Settings → Environment Variables** and add `ANTHROPIC_API_KEY`
4. Deploy — Vercel handles the rest automatically

---

## Troubleshooting

| Problem | Solution |
|---|---|
| "No transcript found" | The video doesn't have captions. Try a different video. |
| "Invalid API key" | Check that your key in `.env.local` is correct and restart `npm run dev`. |
| App won't start | Make sure you ran `npm install` first. |
| Port 3000 in use | Run `npm run dev -- -p 3001` to use port 3001 instead. |
