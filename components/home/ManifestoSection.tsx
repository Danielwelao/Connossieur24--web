import { Fragment } from "react";
import styles from "./StoryAndTimeline.module.css";

const BEFORE_WORDS = ["Most", "attacks", "do", "not", "break", "in."] as const;
const HIGHLIGHT_WORDS = ["They", "get", "invited", "in."] as const;
const AFTER_WORDS = [
  "A",
  "fake",
  "alert,",
  "a",
  "friendly",
  "voice,",
  "a",
  "link",
  "that",
  "looks",
  "right.",
  "Thirty",
  "days",
  "of",
  "practice",
  "is",
  "how",
  "you",
  "learn",
  "to",
  "say",
  "no.",
] as const;

export default function ManifestoSection() {
  return (
    <section className={`c24-band ${styles.manifesto}`} id="why">
      <div className="c24-wrap">
        <p className="c24-kicker c24-kicker-brand">Why it matters</p>
        <p className={styles.scrub} id="scrub">
          {BEFORE_WORDS.map((word, index) => (
            <Fragment key={`pre-${index}`}>
              <span className="c24-word" data-scrub-word="">
                {word}
              </span>{" "}
            </Fragment>
          ))}
          <mark className="c24-hl" data-scrub-mark="">
            {HIGHLIGHT_WORDS.map((word, index) => (
              <Fragment key={`hl-${index}`}>
                <span className="c24-word" data-scrub-word="">
                  {word}
                </span>
                {index < HIGHLIGHT_WORDS.length - 1 ? " " : null}
              </Fragment>
            ))}
          </mark>{" "}
          {AFTER_WORDS.map((word, index) => (
            <Fragment key={`post-${index}`}>
              <span className="c24-word" data-scrub-word="">
                {word}
              </span>
              {index < AFTER_WORDS.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}