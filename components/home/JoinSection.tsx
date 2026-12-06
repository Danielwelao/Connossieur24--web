import JoinForm from "./JoinForm";
import styles from "./AudienceAndClosing.module.css";

export default function JoinSection() {
  return (
    <section className={`c24-band ${styles.joinBand}`} id="join">
      <div className={`c24-wrap ${styles.join}`}>
        <div data-c24-rv="">
          <p className="c24-kicker">Join the programme</p>
          <h2>Thirty days from now, harder to hack.</h2>
          <p className={styles.joinSub}>
            Leave your email and your first lesson arrives when your cohort
            opens. We email about the programme only.
          </p>
        </div>

        <JoinForm />
      </div>
    </section>
  );
}