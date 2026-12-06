import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content", "october");
const SLUG_PATTERN = /^[a-z0-9-]+$/i;

export interface OctoberLessonSummary {
  slug: string;
  dayNumber: number;
  title: string;
  summary: string;
  date: string;
  isAvailable: boolean;
  readingMinutes: number;
}

export interface OctoberLesson extends OctoberLessonSummary {
  content: string;
  prevSlug: string | null;
  prevTitle: string | null;
  nextSlug: string | null;
  nextTitle: string | null;
}

function getTodayWAT(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function normalizeDate(rawDate: unknown): string {
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    return rawDate.toISOString().split("T")[0];
  }
  if (typeof rawDate === "string") {
    return rawDate.trim();
  }
  return "";
}

function stripMarkdown(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_~>#]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractExcerpt(frontmatter: Record<string, unknown>, content: string): string {
  const explicit =
    typeof frontmatter.description === "string"
      ? frontmatter.description.trim()
      : typeof frontmatter.summary === "string"
        ? frontmatter.summary.trim()
        : "";

  if (explicit) {
    return explicit;
  }

  const blocks = content.split(/\n\s*\n/);
  for (const block of blocks) {
    const trimmed = block.trim();
    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("![") ||
      trimmed.startsWith("```") ||
      trimmed.startsWith("<") ||
      trimmed.startsWith("---")
    ) {
      continue;
    }

    const plain = stripMarkdown(trimmed);
    if (plain.length >= 24) {
      return plain.length > 140 ? `${plain.slice(0, 137).trimEnd()}...` : plain;
    }
  }

  return "Practical daily cybersecurity habit from the 30-day archive.";
}

function estimateReadingMinutes(content: string): number {
  const words = stripMarkdown(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function parseDayNumber(rawDay: unknown, slug: string): number {
  if (typeof rawDay === "number" && Number.isFinite(rawDay)) {
    return Math.trunc(rawDay);
  }
  if (typeof rawDay === "string") {
    const parsed = Number.parseInt(rawDay, 10);
    if (Number.isFinite(parsed)) return parsed;
  }
  const match = slug.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

export function formatReleaseDate(
  dateStr: string,
  style: "short" | "long"
): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr || "October";
  }

  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }

  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: style === "long" ? "long" : "short",
    day: "numeric",
    ...(style === "short" ? { year: "numeric" } : {}),
  }).format(parsed);
}

export function getOctoberLessons(): OctoberLessonSummary[] {
  if (!fs.existsSync(CONTENT_DIR)) {
    return [];
  }

  const todayWAT = getTodayWAT();
  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((filename) => filename.endsWith(".mdx"));

  const lessons = files.map((filename) => {
    const slug = filename.replace(/\.mdx$/, "");
    const filePath = path.join(CONTENT_DIR, filename);
    const fileContents = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(fileContents);
    const frontmatter = data as Record<string, unknown>;

    const date = normalizeDate(frontmatter.date);
    const isAvailable = !date || todayWAT >= date;
    const dayNumber = parseDayNumber(frontmatter.day, slug);
    const title =
      typeof frontmatter.title === "string" && frontmatter.title.trim()
        ? frontmatter.title.trim()
        : `Day ${dayNumber || slug}`;

    return {
      slug,
      dayNumber,
      title,
      summary: extractExcerpt(frontmatter, content),
      date,
      isAvailable,
      readingMinutes: estimateReadingMinutes(content),
    };
  });

  return lessons.sort((a, b) => a.dayNumber - b.dayNumber);
}

export function getOctoberLesson(slug: string): OctoberLesson | null {
  if (!SLUG_PATTERN.test(slug) || !fs.existsSync(CONTENT_DIR)) {
    return null;
  }

  const resolvedPath = path.resolve(CONTENT_DIR, `${slug}.mdx`);
  const safePrefix = CONTENT_DIR.endsWith(path.sep)
    ? CONTENT_DIR
    : `${CONTENT_DIR}${path.sep}`;

  if (!resolvedPath.startsWith(safePrefix) || !fs.existsSync(resolvedPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(resolvedPath, "utf8");
  const { data, content } = matter(fileContents);
  const frontmatter = data as Record<string, unknown>;

  const todayWAT = getTodayWAT();
  const date = normalizeDate(frontmatter.date);
  const isAvailable = !date || todayWAT >= date;
  const dayNumber = parseDayNumber(frontmatter.day, slug);
  const title =
    typeof frontmatter.title === "string" && frontmatter.title.trim()
      ? frontmatter.title.trim()
      : `Day ${dayNumber || slug}`;

  const allLessons = getOctoberLessons();
  const currentIdx = allLessons.findIndex((item) => item.slug === slug);
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx > -1 && currentIdx < allLessons.length - 1
      ? allLessons[currentIdx + 1]
      : null;

  return {
    slug,
    dayNumber,
    title,
    summary: extractExcerpt(frontmatter, content),
    date,
    isAvailable,
    readingMinutes: estimateReadingMinutes(content),
    content,
    prevSlug: prevLesson?.slug ?? null,
    prevTitle: prevLesson?.isAvailable ? prevLesson.title : null,
    nextSlug: nextLesson?.slug ?? null,
    nextTitle: nextLesson?.isAvailable ? nextLesson.title : null,
  };
}