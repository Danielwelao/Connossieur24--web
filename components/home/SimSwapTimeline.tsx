import styles from "./StoryAndTimeline.module.css";

const TIMELINE_STEPS = [
  {
    when: "Before",
    title: "They collect your details",
    body: "Your name, number and birthday come from leaks and public posts.",
    danger: false,
  },
  {
    when: "Hour 0",
    title: "The number is moved",
    body: "Someone poses as you, or an insider helps, to put your number on a new SIM.",
    danger: false,
  },
  {
    when: "Hour 1",
    title: "Your phone goes quiet",
    body: "Your signal drops. Calls and texts now reach the attacker instead.",
    danger: false,
  },
  {
    when: "Hour 1 to 2",
    title: "Passwords get reset",
    body: "Reset codes sent by SMS arrive on their SIM, so they can take over accounts.",
    danger: false,
  },
  {
    when: "Hour 2 onward",
    title: "Accounts are emptied",
    body: "Money and data move before most people realise the signal loss was an attack.",
    danger: true,
  },
] as const;

const BREAK_CHAIN_STEPS = [
  {
    label: "Login codes",
    text: "Use an authenticator app instead of SMS codes.",
  },
  {
    label: "SIM protection",
    text: "Add a PIN to your SIM and phone number.",
  },
  {
    label: "Bank alerts",
    text: "Turn on in-app alerts and transfer limits.",
  },
] as const;

export default function SimSwapTimeline() {
  return (
    <section className={`c24-band ${styles.timelineBand}`} id="timeline">
      <div className="c24-wrap">
        <p className="c24-kicker c24-kicker-brand" data-c24-rv="">
          Illustrated timeline
        </p>
        <h2 className="c24-sec-title" data-c24-rv="">
          A SIM swap,{" "}
          <mark className="c24-hl" data-c24-hl="">
            hour by hour
          </mark>
        </h2>
        <p className="c24-sec-sub" data-c24-rv="">
          One of the quietest ways to lose an account. This is a simplified,
          typical sequence, shown to explain the idea.
        </p>

        <div className={styles.tl} id="tl">
          <div className={styles.tlTrack} data-tl-track="">
            <div className={styles.tlLine} aria-hidden="true">
              <div className={styles.tlFill} />
            </div>

            <ol className={styles.tlList}>
              {TIMELINE_STEPS.map((item) => (
                <li
                  key={item.when}
                  className={`${styles.tlItem} ${
                    item.danger ? styles.tlItemDanger : ""
                  }`}
                  data-tl-item=""
                  data-active="true"
                >
                  <span className={styles.tlDot} aria-hidden="true" />
                  <span className={styles.tlWhen}>{item.when}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.tlFix} data-c24-rv="">
            <h3>You can break the chain at three points</h3>
            <div className={styles.chips2}>
              {BREAK_CHAIN_STEPS.map((chip) => (
                <div key={chip.label} className={styles.chip2}>
                  <b>{chip.label}</b>
                  {chip.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}