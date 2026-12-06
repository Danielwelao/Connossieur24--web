"use client";

import { KeyboardEvent, useMemo, useState } from "react";
import Link from "next/link";
import type { OctoberLessonSummary } from "@/lib/october";
import { useProgrammeProgress } from "@/lib/programme-progress";
import styles from "./InteractiveTools.module.css";

interface ProgrammeSectionProps {
  lessons: OctoberLessonSummary[];
}

interface WeekGroup {
  id: string;
  label: string;
  description: string;
  minDay: number;
  maxDay: number;
}

const WEEK_GROUPS: readonly WeekGroup[] = [
  {
    id: "week-1",
    label: "Week 1 · Days 1–7",
    description:
      "Start with the core habits from the first week of the 30-day archive. Open any card to read the full lesson.",
    minDay: 1,
    maxDay: 7,
  },
  {
    id: "week-2",
    label: "Week 2 · Days 8–14",
    description:
      "Continue into week two with practical steps for spotting threats and tightening everyday workflows.",
    minDay: 8,
    maxDay: 14,
  },
  {
    id: "week-3",
    label: "Week 3 · Days 15–21",
    description:
      "Build deeper defence habits across devices, networks, and daily online routines.",
    minDay: 15,
    maxDay: 21,
  },
  {
    id: "week-4",
    label: "Week 4 · Days 22–28",
    description:
      "Sharpen your response to everyday scams, payment risks, and account recovery scenarios.",
    minDay: 22,
    maxDay: 28,
  },
  {
    id: "review",
    label: "Review · Days 29–30",
    description:
      "Bring the month together into a lasting security routine you can keep using all year.",
    minDay: 29,
    maxDay: 30,
  },
];

function formatUnlockDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export default function ProgrammeSection({ lessons }: ProgrammeSectionProps) {
  const [selectedWeekIdx, setSelectedWeekIdx] = useState(0);
  const { isDayDone, toggleDay } = useProgrammeProgress();

  const totalCount = lessons.length || 30;
  const completedCount = lessons.filter((item) =>
    isDayDone(item.dayNumber)
  ).length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const currentWeek = WEEK_GROUPS[selectedWeekIdx];

  const visibleLessons = useMemo(
    () =>
      lessons.filter(
        (lesson) =>
          lesson.dayNumber >= currentWeek.minDay &&
          lesson.dayNumber <= currentWeek.maxDay
      ),
    [lessons, currentWeek]
  );

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (index + 1) % WEEK_GROUPS.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (index - 1 + WEEK_GROUPS.length) % WEEK_GROUPS.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = WEEK_GROUPS.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      setSelectedWeekIdx(nextIdx);
      const nextButton = document.getElementById(
        `tab-${WEEK_GROUPS[nextIdx].id}`
      );
      nextButton?.focus();
    }
  };

  return (
    <section className="c24-band" id="programme">
      <div className="c24-wrap">
        <div className={styles.progHeader}>
          <div>
            <p className="c24-kicker c24-kicker-brand" data-c24-rv="">
              Foundational module
            </p>
            <h2 className="c24-sec-title" data-c24-rv="">
              The{" "}
              <mark className="c24-hl" data-c24-hl="">
                30-day
              </mark>{" "}
              track
            </h2>
            <p className="c24-sec-sub" data-c24-rv="">
              Thirty practical lessons, originally launched for October
              Cybersecurity Awareness Month and kept open year-round. Read any
              lesson and tick days off; progress stays synced in this browser.
            </p>
          </div>

          <Link
            href="/october"
            className={`c24-btn c24-btn-sm ${styles.progArchive}`}
            data-c24-rv=""
          >
            <span>Open full archive</span>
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

        <div className={styles.prog} data-c24-rv="">
          <div
            className={styles.barTrack}
            role="progressbar"
            aria-label="Programme progress"
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-valuenow={completedCount}
          >
            <div
              className={styles.barFill}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className={styles.progText} role="status" aria-live="polite">
            {completedCount} of {totalCount} days done
          </span>
        </div>

        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Programme weeks"
          data-c24-rv=""
        >
          {WEEK_GROUPS.map((week, index) => {
            const isSelected = index === selectedWeekIdx;

            return (
              <button
                key={week.id}
                id={`tab-${week.id}`}
                type="button"
                role="tab"
                className={styles.tabBtn}
                aria-selected={isSelected}
                aria-controls="programme-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedWeekIdx(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {week.label}
              </button>
            );
          })}
        </div>

        <div
          id="programme-panel"
          role="tabpanel"
          aria-labelledby={`tab-${currentWeek.id}`}
        >
          <p className={styles.themeLine} data-c24-rv="">
            {currentWeek.description}
          </p>

          {visibleLessons.length === 0 ? (
            <p className={styles.empty}>
              No lessons are published in this section yet.
            </p>
          ) : (
            <div className={styles.days}>
              {visibleLessons.map((lesson, index) => {
                const isDone = isDayDone(lesson.dayNumber);

                if (!lesson.isAvailable) {
                  return (
                    <article
                      key={`${currentWeek.id}-${lesson.slug}`}
                      className={`${styles.day} ${styles.dayLocked}`}
                      style={{ animationDelay: `${index * 45}ms` }}
                    >
                      <div>
                        <div className={styles.dayMeta}>
                          <span className={styles.dayNum}>
                            DAY {String(lesson.dayNumber).padStart(2, "0")}
                          </span>
                        </div>
                        <h3>Upcoming lesson</h3>
                        <p>
                          This lesson unlocks automatically on its scheduled
                          release date.
                        </p>
                      </div>
                      <div className={styles.dayFooter}>
                        <span className={styles.dayLockNote}>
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
                          Unlocks {formatUnlockDate(lesson.date)}
                        </span>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={`${currentWeek.id}-${lesson.slug}`}
                    className={`${styles.day} ${isDone ? styles.dayDone : ""}`}
                    style={{ animationDelay: `${index * 45}ms` }}
                  >
                    <div>
                      <div className={styles.dayMeta}>
                        <span className={styles.dayReadTime}>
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
                      <h3>
                        <Link
                          href={`/october/${lesson.slug}`}
                          className={styles.dayTitleLink}
                        >
                          {lesson.title}
                        </Link>
                      </h3>
                      <p>{lesson.summary}</p>
                    </div>

                    <div className={styles.dayFooter}>
                      <Link
                        href={`/october/${lesson.slug}`}
                        className={styles.dayReadLink}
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
          )}
        </div>
      </div>
    </section>
  );
}