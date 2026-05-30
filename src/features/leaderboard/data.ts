import { LeaderboardResponse, ModelData } from "./types";

const PUBLIC_LEADERBOARD_URL = "https://artificialanalysis.ai/leaderboards/models";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function stripTags(value: string): string {
  return decodeHtmlEntities(value)
    .replace(/<svg[\s\S]*?<\/svg>/g, "")
    .replace(/<img[^>]*>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumber(value: string): number | undefined {
  if (!value || value === "--") {
    return undefined;
  }

  const normalized = value.replace(/[^0-9.]/g, "");
  if (!normalized) {
    return undefined;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseCurrency(value: string): number | undefined {
  return parseNumber(value);
}

function parseContextWindow(value: string): number | undefined {
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "--") {
    return undefined;
  }

  const match = normalized.match(/^([0-9.]+)\s*([km])?$/);
  if (!match) {
    return parseNumber(normalized);
  }

  const amount = Number(match[1]);
  const unit = match[2];

  if (!Number.isFinite(amount)) {
    return undefined;
  }

  if (unit === "m") {
    return Math.round(amount * 1_000_000);
  }

  if (unit === "k") {
    return Math.round(amount * 1_000);
  }

  return Math.round(amount);
}

function extractRows(html: string): string[] {
  const tbodyMatch = html.match(/<tbody\b[\s\S]*?>([\s\S]*?)<\/tbody>/i);
  if (!tbodyMatch) {
    throw new Error("Could not find leaderboard table body");
  }

  return Array.from(tbodyMatch[1].matchAll(/<tr\b[\s\S]*?<\/tr>/gi)).map(
    (match) => match[0],
  );
}

function parsePublicRow(rowHtml: string, index: number): ModelData | null {
  const cells = Array.from(rowHtml.matchAll(/<td\b[\s\S]*?>([\s\S]*?)<\/td>/gi)).map(
    (match) => stripTags(match[1]),
  );

  if (cells.length < 9) {
    return null;
  }

  const name = cells[0];
  const contextWindow = parseContextWindow(cells[1]);
  const creator = cells[2] || "Unknown";
  const intelligence = parseNumber(cells[3]);
  const price = parseCurrency(cells[4]);
  const speed = parseNumber(cells[5]);
  const latency = parseNumber(cells[6]);
  const totalResponseTime = parseNumber(cells[7]);
  const slug = slugify(name) || `model-${index + 1}`;
  const creatorSlug = slugify(creator) || `creator-${index + 1}`;
  const links = Array.from(
    rowHtml.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi),
  );

  const modelLink = links[0]?.[1]
    ? new URL(links[0][1], PUBLIC_LEADERBOARD_URL).toString()
    : undefined;
  const providersLink = links[1]?.[1]
    ? new URL(links[1][1], PUBLIC_LEADERBOARD_URL).toString()
    : undefined;

  return {
    id: `public-${slug}-${index + 1}`,
    name,
    slug,
    model_creator: {
      id: creatorSlug,
      name: creator,
      slug: creatorSlug,
    },
    evaluations: {
      artificial_analysis_intelligence_index: intelligence,
    },
    pricing: {
      price_1m_blended_3_to_1: price,
    },
    median_output_tokens_per_second: speed,
    median_time_to_first_token_seconds: latency,
    total_response_time_seconds: totalResponseTime,
    context_window: contextWindow,
    links: {
      model: modelLink,
      providers: providersLink,
    },
  };
}

async function fetchFromPublicLeaderboard(): Promise<ModelData[]> {
  const response = await fetch(PUBLIC_LEADERBOARD_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Public leaderboard returned ${response.status}`);
  }

  const html = await response.text();
  const models = extractRows(html)
    .map((row, index) => parsePublicRow(row, index))
    .filter((model): model is ModelData => model !== null);

  if (models.length === 0) {
    throw new Error("No leaderboard rows were parsed");
  }

  return models;
}

export async function getLeaderboardData(): Promise<LeaderboardResponse> {
  const refreshedAt = new Date().toISOString();
  const data = await fetchFromPublicLeaderboard();
  return {
    data,
    meta: {
      source: "website",
      message:
        "Data is loaded directly from the public Artificial Analysis leaderboard page.",
      refreshed_at: refreshedAt,
    },
  };
}
