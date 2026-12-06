import styles from "./AudienceAndClosing.module.css";

const TRUST_ITEMS = [
  {
    title: "Local by design",
    body: "The password lab and phishing drill run in your browser. No password, answer or score is sent anywhere.",
  },
  {
    title: "Stated assumptions",
    body: "Every crack-time estimate names the hardware and hash speed behind it, so you can judge the number.",
  },
  {
    title: "Fictional examples",
    body: "Practice messages use made-up companies. Real banks and brands are never imitated, even for training.",
  },
] as const;

export default function TrustSection() {
  return (
    <section className="c24-band" id="trust">
      <div className="c24-wrap">
        <p className="c24-kicker c24-kicker-brand" data-c24-rv="">
          How it works
        </p>
        <h2 className="c24-sec-title" data-c24-rv="">
          Built to be{" "}
          <mark className="c24-hl" data-c24-hl="">
            safe
          </mark>{" "}
          to use
        </h2>
        <p className="c24-sec-sub" data-c24-rv="">
          A security site has to earn trust before it asks for any.
        </p>

        <div className={styles.trust}>
          {TRUST_ITEMS.map((item) => (
            <div key={item.title} className={styles.trustItem} data-c24-rv="">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}