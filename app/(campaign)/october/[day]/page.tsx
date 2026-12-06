import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { formatReleaseDate, getOctoberLesson } from "@/lib/october";
import MarkCompleteButton from "@/components/MarkCompleteButton";
import styles from "../October.module.css";

export const dynamic = "force-dynamic";

interface DayPageProps {
  params: Promise<{ day: string }>;
}

export async function generateMetadata({
  params,
}: DayPageProps): Promise<Metadata> {
  const { day } = await params;
  const lesson = getOctoberLesson(day);

  if (!lesson) {
    return { title: "Lesson Not Found · Connossieur24" };
  }

  if (!lesson.isAvailable) {
    return {
      title: `Day ${lesson.dayNumber} (Upcoming) · Connossieur24`,
      description: "This lesson unlocks on its scheduled release date.",
    };
  }

  return {
    title: `${lesson.title} · Connossieur24`,
    description: lesson.summary,
  };
}

export default async function DayPage({ params }: DayPageProps) {
  const { day } = await params;
  const lesson = getOctoberLesson(day);

  if (!lesson) {
    notFound();
  }

  if (!lesson.isAvailable) {
    const unlockDate = formatReleaseDate(lesson.date, "long");

    return (
      <section className={styles.statusPage}>
        <div className="c24-wrap">
          <div className={styles.statusCard}>
            <div className={styles.statusIcon} aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </div>
            <span className={styles.statusBadge}>
              Day {String(lesson.dayNumber).padStart(2, "0")} · Upcoming
            </span>
            <h1>Not unlocked yet</h1>
            <p>
              This lesson opens on {unlockDate}. Check back then or explore the
              published lessons in the archive.
            </p>
            <div className={styles.statusActions}>
              <Link className="c24-btn c24-btn-dark" href="/october">
                Back to 30 Days of Cyber
              </Link>
              <Link className="c24-btn" href="/#phish">
                Try the phishing drill
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const publishedDate = formatReleaseDate(lesson.date, "short");

  return (
    <section className={styles.lessonPage}>
      <div className={`c24-wrap ${styles.lessonWrap}`}>
        <Link className={styles.backLink} href="/october">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
          <span>Back to 30 Days of Cyber</span>
        </Link>

        <article className={styles.article}>
          <header className={styles.articleHeader}>
            <div className={styles.articleMeta}>
              {publishedDate && (
                <span className={styles.metaItem}>{publishedDate}</span>
              )}
              <span className={styles.metaItem}>
                {lesson.readingMinutes} min read
              </span>
            </div>
            <h1 className={styles.articleTitle}>{lesson.title}</h1>
          </header>

          <div className={styles.articleBody}>
            <div className={styles.mdxBody}>
              <MDXRemote source={lesson.content} />
            </div>
          </div>

          <nav className={styles.lessonNav} aria-label="Lesson navigation">
            <div>
              {lesson.prevSlug && (
                <Link
                  className={styles.navStep}
                  href={`/october/${lesson.prevSlug}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  <span>Previous lesson</span>
                </Link>
              )}
            </div>

            <MarkCompleteButton day={String(lesson.dayNumber)} />

            <div className={styles.navNext}>
              {lesson.nextSlug && (
                <Link
                  className={styles.navStep}
                  href={`/october/${lesson.nextSlug}`}
                >
                  <span>Next lesson</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </Link>
              )}
            </div>
          </nav>
        </article>
      </div>
    </section>
  );
}