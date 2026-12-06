import Image from "next/image";
import styles from "./AudienceAndClosing.module.css";

interface AudienceCard {
  id: "students" | "traders" | "owners" | "staff";
  title: string;
  body: string;
  focus: string;
  artClass: string;
  photo?: {
    src: string;
    alt: string;
  };
}

/**
 * To replace any placeholder artwork with a real photo, add a `photo` property
 * pointing to a file in `public/` (for example `{ src: "/photos/students.jpg", alt: "..." }`).
 * The card layout, parallax, hover zoom, and bottom scrim keep working unchanged.
 */
const AUDIENCE_CARDS: readonly AudienceCard[] = [
  {
    id: "students",
    title: "Students",
    body: "Fake scholarship and job offers that ask for your details.",
    focus: "Focus · Spotting fake links & scholarship scams",
    artClass: styles.art1,
  },
  {
    id: "traders",
    title: "Traders and freelancers",
    body: "Fake payment alerts and receipts that never reach your account.",
    focus: "Focus · Mobile money & fake transfer alerts",
    artClass: styles.art2,
  },
  {
    id: "owners",
    title: "Business owners",
    body: "Invoice changes and messages that pretend to come from you.",
    focus: "Focus · Invoice fraud & impersonation",
    artClass: styles.art3,
  },
  {
    id: "staff",
    title: "Office staff",
    body: "Emails that try to steal a work login and open the door.",
    focus: "Focus · Phishing emails & work logins",
    artClass: styles.art4,
  },
];

function PlaceholderGlyph({ id }: { id: AudienceCard["id"] }) {
  switch (id) {
    case "students":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 9l10-5 10 5-10 5L2 9Z" />
          <path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" />
        </svg>
      );
    case "traders":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="6" width="18" height="13" rx="2" />
          <path d="M3 10h18M16 14h2" />
        </svg>
      );
    case "owners":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="7" width="18" height="12" rx="2" />
          <path d="M9 7V5h6v2M3 12h18" />
        </svg>
      );
    case "staff":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="5" width="14" height="10" rx="1.5" />
          <path d="M2 19h20" />
        </svg>
      );
  }
}

export default function AudienceSection() {
  return (
    <section className="c24-band" id="audience">
      <div className="c24-wrap">
        <p className="c24-kicker c24-kicker-brand" data-c24-rv="">
          Who it is for
        </p>
        <h2 className="c24-sec-title" data-c24-rv="">
          Built for{" "}
          <mark className="c24-hl" data-c24-hl="">
            everyday
          </mark>{" "}
          people
        </h2>
        <p className="c24-sec-sub" data-c24-rv="">
          Different people meet different scams. Start where you are most
          exposed.
        </p>

        <div className={styles.aud}>
          {AUDIENCE_CARDS.map((card) => (
            <article key={card.id} className={styles.pc} data-c24-rv="">
              <div className={styles.ph} data-c24-parallax="">
                {card.photo ? (
                  <Image
                    src={card.photo.src}
                    alt={card.photo.alt}
                    fill
                    sizes="(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 25vw"
                    className={styles.phImg}
                  />
                ) : (
                  <div
                    className={`${styles.art} ${card.artClass}`}
                    aria-hidden="true"
                  >
                    <PlaceholderGlyph id={card.id} />
                    <span className={styles.phl}>Photo placeholder</span>
                  </div>
                )}
              </div>
              <div className={styles.cap}>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <span className={styles.capStart}>{card.focus}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}