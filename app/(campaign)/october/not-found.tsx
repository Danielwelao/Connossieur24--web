import Link from "next/link";
import styles from "./October.module.css";

export default function OctoberCampaignNotFound() {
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

          <span className={styles.statusBadge}>Lesson unavailable</span>

          <h1>We could not find that lesson.</h1>
          <p>
            The lesson link may be mistyped or not published yet. Browse all
            available modules in the 30 Days of Cyber archive or practise on the
            simulators.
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

        <p className={styles.statusFoot}>
          One habit a day builds lasting security.
        </p>
      </div>
    </section>
  );
}