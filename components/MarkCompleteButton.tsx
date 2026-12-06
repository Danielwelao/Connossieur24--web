"use client";

import { useProgrammeProgress } from "@/lib/programme-progress";
import styles from "./MarkCompleteButton.module.css";

interface MarkCompleteButtonProps {
  day: string;
}

export default function MarkCompleteButton({ day }: MarkCompleteButtonProps) {
  const { isDayDone, toggleDay } = useProgrammeProgress();
  const isCompleted = isDayDone(day);

  return (
    <button
      type="button"
      onClick={() => toggleDay(day)}
      aria-pressed={isCompleted}
      className={`${styles.button} ${isCompleted ? styles.completed : ""}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isCompleted ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="m8.5 12.2 2.4 2.4 4.8-5" />
          </>
        ) : (
          <circle cx="12" cy="12" r="9" />
        )}
      </svg>
      <span>{isCompleted ? "Completed" : "Mark as completed"}</span>
    </button>
  );
}