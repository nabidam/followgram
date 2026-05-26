# Followgram

Analyze your Instagram follower network — runs entirely in your browser, no data ever leaves your device.

## What it does

Upload your official Instagram data export (.zip) and instantly see:

- **Who doesn't follow you back** — accounts you follow that don't follow you
- **Who you don't follow back** — accounts that follow you that you don't follow
- **Mutual follows** — accounts you both follow each other
- **Growth over time** — cumulative follower/following chart by month

All results are searchable, sortable, and link directly to each Instagram profile.

## How to get your Instagram data export

1. Open Instagram → **Settings** → **Your activity**
2. Go to **Download your information** → **Download or transfer information**
3. Select **Some of your information** → check **Followers and following**
4. Choose **Download to device**, format **JSON**, then request the download
5. Instagram will email you a link when the file is ready (usually within minutes)

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` and upload your `.zip` file.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Shadcn UI (base-nova style)
- JSZip — in-browser zip extraction
- Recharts — growth chart

## Privacy

Everything runs locally in your browser. No servers, no analytics, no data collection. Your Instagram data is never uploaded anywhere.

## Development

```bash
npm run dev      # start dev server
npm run build    # production build
npm run lint     # ESLint + TypeScript checks
```
