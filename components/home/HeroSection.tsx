import styles from "./HeroAndBento.module.css";

export default function HeroSection() {
  return (
    <section className={styles.hero}>
      <div className={`c24-wrap ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <h1 className={styles.heroTitle}>
            Spot the scam before it <em>spots you.</em>
          </h1>
          <p className={styles.heroLead}>
            Practical lessons and live simulators on the attacks people in
            Nigeria actually face: fake bank alerts, SIM swaps, cloned delivery
            messages and stolen passwords. Learn a habit, test yourself, and
            stay harder to hack.
          </p>
          <div className={styles.ctaRow}>
            <a className="c24-btn c24-btn-sun" href="#phish">
              Try the phishing drill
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
            </a>
            <a className="c24-btn c24-btn-ghost-w" href="#lab">
              Test a password
            </a>
          </div>
        </div>

        <div className={styles.stage} aria-hidden="true">
          <div className={styles.phone}>
            <div className={styles.island} />
            <div className={styles.pHead}>
              <div className={styles.pAv}>M</div>
              <div>
                <b>Meridian Bank</b>
                <small>Text message · now</small>
              </div>
            </div>
            <div className={styles.bubble}>
              URGENT: your account will be restricted in 24 hours. Verify now:{" "}
              <u>meridian-secure-verify.com/login</u>
            </div>
            <div className={styles.pTime}>Sent from an unknown number</div>
            <div className={styles.reply}>
              <span className={styles.replyPrimary}>Tap to verify</span>
              <span className={styles.replySecondary}>Ignore</span>
            </div>
          </div>
          <span className={`${styles.tag} ${styles.tag1}`}>
            Lookalike domain
          </span>
          <span className={`${styles.tag} ${styles.tag2}`}>
            Fake 24-hour deadline
          </span>
          <span className={`${styles.tag} ${styles.tag3}`}>Unknown sender</span>
        </div>
      </div>
    </section>
  );
}