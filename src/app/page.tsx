import LeaderboardTable from "@/features/leaderboard/LeaderboardTable";
import { getLeaderboardData } from "@/features/leaderboard/data";
import ThemeToggle from "@/features/theme/ThemeToggle";
import { LeaderboardMeta, ModelData } from "@/features/leaderboard/types";

export default async function Home() {
  let models: ModelData[] = [];
  let meta: LeaderboardMeta = {
    source: "website",
    message: undefined,
    refreshed_at: new Date().toISOString(),
  };
  let loadError: string | null = null;

  try {
    const leaderboard = await getLeaderboardData();
    models = leaderboard.data;
    meta = leaderboard.meta;
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load leaderboard data.";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight">AI Models Leaderboard</h1>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Independent analysis of AI. Compare models by intelligence, speed, and price.
            </p>
          </div>
          <ThemeToggle />
        </header>

        {loadError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <h2 className="font-semibold mb-2">Error loading data</h2>
            <p>{loadError}</p>
            <p className="mt-2 text-sm text-red-500 dark:text-red-300">
              This page now loads directly from the public Artificial Analysis website, so this
              error usually means their site could not be reached or its markup changed.
            </p>
          </div>
        ) : (
          <LeaderboardTable initialMeta={meta} initialModels={models} />
        )}
      </div>
    </main>
  );
}
