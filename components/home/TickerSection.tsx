import styles from "./HeroAndBento.module.css";

const TICKER_ITEMS = [
  "Fake bank alerts",
  "SIM swap",
  "Delivery fee scams",
  "CEO gift-card requests",
  "Fake job offers",
  "Chat code theft",
  "Lookalike domains",
  "Credential stuffing",
  "Ransomware",
  "Fake receipts",
] as const;

export default function TickerSection() {
  return (
    <div className={styles.ticker} aria-hidden="true">
      <div className={styles.tickerViewport}>
        <div className={styles.track}>
          {TICKER_ITEMS.map((item) => (
            <span key={`a-${item}`} className={styles.trackItem}>
              <span className={styles.trackDot} />
              {item}
            </span>
          ))}
          {TICKER_ITEMS.map((item) => (
            <span
              key={`b-${item}`}
              className={`${styles.trackItem} ${styles.trackDuplicate}`}
            >
              <span className={styles.trackDot} />
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}