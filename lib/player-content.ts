import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export type PlayerStatLine = {
  period: string;
  gp: number | null;
  mpg: number | null;
  pts: number | null;
  reb: number | null;
  ast: number | null;
  fgPct: number | null;
  tpPct: number | null;
  ftPct: number | null;
  tsPct: number | null;
};

export type PlayerSource = { label: string; url: string; retrievedAt: string };

export type PlayerArticle = {
  slug: string;
  player: string;
  team: string;
  position: string;
  title: string;
  summary: string;
  publishedAt: string;
  updatedAt: string;
  status: "draft" | "published";
  asOf: string;
  tags: string[];
  stats: PlayerStatLine[];
  contract: { seasonSalary: string; years: string; options: string };
  sources: PlayerSource[];
  body: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content", "players");
const REQUIRED = ["slug", "player", "title", "summary", "publishedAt", "status", "asOf", "sources"] as const;

export function parsePlayerArticle(raw: string, fileName = "article.md"): PlayerArticle {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${fileName}: missing JSON frontmatter`);
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(match[1]) as Record<string, unknown>;
  } catch {
    throw new Error(`${fileName}: frontmatter is not valid JSON`);
  }
  for (const key of REQUIRED) {
    if (data[key] === undefined || data[key] === "") throw new Error(`${fileName}: missing required field "${key}"`);
  }
  if (data.status !== "draft" && data.status !== "published") {
    throw new Error(`${fileName}: status must be "draft" or "published"`);
  }
  if (!Array.isArray(data.sources) || data.sources.length === 0) {
    throw new Error(`${fileName}: sources must contain at least one entry`);
  }
  return { ...(data as Omit<PlayerArticle, "body">), body: match[2].trim() };
}

/** Drafts are visible in local development and Vercel preview, never in production. */
export function draftsVisible(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV === "development" || env.VERCEL_ENV === "preview";
}

export async function getPlayerArticles(): Promise<PlayerArticle[]> {
  let files: string[];
  try {
    files = await readdir(CONTENT_DIR);
  } catch {
    return [];
  }
  const articles = await Promise.all(
    files
      .filter((file) => file.endsWith(".md"))
      .map(async (file) => parsePlayerArticle(await readFile(path.join(CONTENT_DIR, file), "utf8"), file)),
  );
  return articles
    .filter((article) => article.status === "published" || draftsVisible())
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPlayerArticle(slug: string): Promise<PlayerArticle | undefined> {
  return (await getPlayerArticles()).find((article) => article.slug === slug);
}

export async function getPublishedPlayerArticles(): Promise<PlayerArticle[]> {
  return (await getPlayerArticles()).filter((article) => article.status === "published");
}
