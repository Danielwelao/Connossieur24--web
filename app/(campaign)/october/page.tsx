import type { Metadata } from "next";
import Link from "next/link";
import { getOctoberLessons } from "@/lib/october";
import OctoberHubClient from "@/components/october/OctoberHubClient";
import styles from "./October.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "30 Days of Cyber · Connossieur24",
  description:
    "All thirty daily lessons from our October Cybersecurity Awareness Month campaign, kept open year-round as a self-paced foundational track.",
};

export default function OctoberCampaignHub() {
  const lessons = getOctoberLessons();

  return (
    <>
      <section className={styles.heroBand}>
        <div className="c24-wrap">
          <Link className={styles.backLinkHero} href="/">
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
            <span>Back to home</span>
          </Link>

          <p className={`c24-kicker ${styles.heroKicker}`}>
            October Awareness Archive · Open Year-Round
          </p>
          <h1 className={styles.heroTitle}>
            30 Days of <em>Cyber</em>
          </h1>
          <p className={styles.heroLead}>
            Originally published daily for October Cybersecurity Awareness
            Month. Work through the full archive at your own pace, every lesson
            builds one practical security habit.
          </p>
        </div>
      </section>

      <section className={styles.hubBand} aria-label="30-day lesson archive">
        <div className="c24-wrap">
          <OctoberHubClient lessons={lessons} />
        </div>
      </section>
    </>
  );
}