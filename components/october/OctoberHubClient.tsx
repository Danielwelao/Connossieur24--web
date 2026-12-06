"use client";

import { KeyboardEvent, useMemo, useState } from "react";
import Link from "next/link";
import type { OctoberLessonSummary } from "@/lib/october";
import { useProgrammeProgress } from "@/lib/programme-progress";
import styles from "@/app/(campaign)/october/October.module.css";

interface OctoberHubClientProps {
  lessons: OctoberLessonSummary[];
}

interface FilterTab {
  id: string;
  label: string;
  minDay: number;
  maxDay: number;
}

const FILTER_TABS: readonly FilterTab[] = [
  { id: "all", label: "All lessons", minDay: 1, maxDay: 99 },
  { id: "week-1", label: "Week 1 (1–7)", minDay: 1, maxDay: 7 },
  { id: "week-2", label: "Week 2 (8–14)", minDay: 8, maxDay: 14 },
  { id: "week-3", label: "Week 3 (15–21)", minDay: 15, maxDay: 21 },
  { id: "week-4", label: "Week 4 (22–28)", minDay: 22, maxDay: 28 },
  { id: "review", label: "Review (29–30)", minDay: 29, maxDay: 30 },
];

function formatShortUnlockDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export default function OctoberHubClient({ lessons }: OctoberHubClientProps) {
  const [selectedTabIdx, setSelectedTabIdx] = useState(0);
  const { isDayDone, toggleDay } = useProgrammeProgress();

  const totalCount = lessons.length || 30;
  const unlockedCount = lessons.filter((item) => item.isAvailable).length;
  const completedInTrack = lessons.filter((item) =>
    isDayDone(item.dayNumber)
  ).length;
  const progressPct =
    totalCount > 0 ? Math.round((completedInTrack / totalCount) * 100) : 0;

  const activeTab = FILTER_TABS[selectedTabIdx];

  const visibleLessons = useMemo(() => {
    if (activeTab.id === "all") return lessons;
    return lessons.filter(
      (item) =>
        item.dayNumber >= activeTab.minDay && item.dayNumber <= activeTab.maxDay
    );
  }, [lessons, activeTab]);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (index + 1) % FILTER_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (index - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = FILTER_TABS.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      setSelectedTabIdx(nextIdx);
      document.getElementById(`oct-tab-${FILTER_TABS[nextIdx].id}`)?.focus();
    }
  };

  if (lessons.length === 0) {
    return (
      <div className={styles.emptyState}>
        No lessons are published in the archive yet. Check back soon.
      </div>
    );
  }

  return (
    <>
      <div className={styles.progressCard}>
        <div className={styles.progressTop}>
          <h2 className={styles.progressTitle}>Your progress</h2>
          <span
            className={styles.progressStats}
            role="status"
            aria-live="polite"
          >
            <strong>{completedInTrack}</strong> of {totalCount} lessons done
            {unlockedCount < totalCount
              ? ` · ${unlockedCount} unlocked`
              : ""}
          </span>
        </div>
        <div
          className={styles.barTrack}
          role="progressbar"
          aria-label="30-day archive completion progress"
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-valuenow={completedInTrack}
        >
          <div className={styles.barFill} style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Filter lessons by week"
      >
        {FILTER_TABS.map((tab, index) => {
          const isSelected = index === selectedTabIdx;
          return (
            <button
              key={tab.id}
              id={`oct-tab-${tab.id}`}
              type="button"
              role="tab"
              className={styles.tabBtn}
              aria-selected={isSelected}
              aria-controls="october-lessons-panel"
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedTabIdx(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id="october-lessons-panel"
        role="tabpanel"
        aria-labelledby={`oct-tab-${activeTab.id}`}
        className={styles.grid}
      >
        {visibleLessons.map((lesson) => {
          const isDone = isDayDone(lesson.dayNumber);

          if (!lesson.isAvailable) {
            return (
              <article
                key={lesson.slug}
                className={`${styles.card} ${styles.cardLocked}`}
              >
                <div>
                  <div className={styles.cardMeta}>
                    <span className={styles.dayBadge}>
                      Day {String(lesson.dayNumber).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>Upcoming lesson</h3>
                  <p className={styles.cardSummary}>
                    This lesson unlocks automatically on its scheduled release
                    date.
                  </p>
                </div>
                <div className={styles.cardFooter}>
                  <span className={styles.lockNote}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                    Unlocks {formatShortUnlockDate(lesson.date)}
                  </span>
                </div>
              </article>
            );
          }

          return (
            <article
              key={lesson.slug}
              className={`${styles.card} ${isDone ? styles.cardDone : ""}`}
            >
              <div>
                <div className={styles.cardMeta}>
                  <span className={styles.readTime}>
                    {lesson.readingMinutes} min read
                  </span>
                  <button
                    type="button"
                    className={styles.chk}
                    aria-pressed={isDone}
                    aria-label={`Mark day ${lesson.dayNumber} done`}
                    onClick={() => toggleDay(lesson.dayNumber)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </button>
                </div>
                <h3 className={styles.cardTitle}>
                  <Link
                    className={styles.cardTitleLink}
                    href={`/october/${lesson.slug}`}
                  >
                    {lesson.title}
                  </Link>
                </h3>
                <p className={styles.cardSummary}>{lesson.summary}</p>
              </div>

              <div className={styles.cardFooter}>
                <Link
                  className={styles.readLink}
                  href={`/october/${lesson.slug}`}
                >
                  <span>Read lesson</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}