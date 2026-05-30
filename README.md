# Artificial Analysis Leaderboard Clone

A full-stack clone of the Artificial Analysis Models Leaderboard built with Next.js, React, and Tailwind CSS. It fetches live model metrics directly from the public Artificial Analysis leaderboard page.

## Features
- **Direct Website Fetching:** Loads live leaderboard data directly from `https://artificialanalysis.ai/leaderboards/models`.
- **Responsive UI:** Clean, responsive design similar to the official Artificial Analysis dashboard using Tailwind CSS.
- **Auto-Refresh:** The page refreshes every 5 minutes and re-requests fresh data from the Artificial Analysis website.
- **Sorting:** Interactive sorting by Model Name, Intelligence Index, Speed, Context Window, and Price.

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure
- `src/app/page.tsx`: Server Component that loads the leaderboard feature.
- `src/features/leaderboard/data.ts`: Server-side integration layer that parses the public leaderboard page.
- `src/features/leaderboard/LeaderboardTable.tsx`: Client Component that handles sorting and refreshes.
- `src/features/leaderboard/types.ts`: Shared TypeScript interfaces for the leaderboard data.
