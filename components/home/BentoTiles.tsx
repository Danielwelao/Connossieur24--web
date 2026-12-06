import styles from "./HeroAndBento.module.css";

const TILES = [
  {
    href: "#lab",
    variant: styles.tileA,
    title: "How long would your password last?",
    body: "Pick an attack scenario and see the crack time, with the hardware assumption shown.",
    cta: "Open the password lab",
  },
  {
    href: "#phish",
    variant: styles.tileB,
    title: "Phishing or legit?",
    body: "Six messages. Inspect the link, make the call, learn the signs.",
    cta: "Start the drill",
  },
  {
    href: "#programme",
    variant: styles.tileC,
    title: "30 days, one habit a day",
    body: "Tick off lessons and watch your progress build.",
    cta: "See the programme",
  },
  {
    href: "#glossary",
    variant: styles.tileD,
    title: "No jargon left behind",
    body: "Sixteen security terms explained in one or two plain sentences.",
    cta: "Browse the glossary",
  },
] as const;

export default function BentoTiles() {
  return (
    <section
      className={`c24-band ${styles.bentoBand}`}
      aria-label="Core tools"
    >
      <div className="c24-wrap">
        <div className={styles.bento}>
          {TILES.map((tile) => (
            <a
              key={tile.href}
              className={`${styles.tile} ${tile.variant}`}
              href={tile.href}
              data-c24-tile=""
              data-c24-rv=""
            >
              <div>
                <h2>{tile.title}</h2>
                <p>{tile.body}</p>
              </div>
              <div className={styles.go}>
                <span>{tile.cta}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}