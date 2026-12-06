"use client";

import { useState } from "react";
import styles from "./InteractiveTools.module.css";

interface DrillMessage {
  id: string;
  from: string;
  addr: string;
  subj: string;
  body: readonly string[];
  label: string;
  real: string;
  phish: boolean;
  signals: readonly string[];
}

const MESSAGES: readonly DrillMessage[] = [
  {
    id: "meridian-alert",
    from: "Meridian Bank Alerts",
    addr: "alerts@meridian-secure-verify.com",
    subj: "Your account will be restricted in 24 hours",
    body: [
      "Dear customer,",
      "We detected unusual activity on your account. To avoid restriction you must confirm your identity within 24 hours.",
    ],
    label: "https://meridianbank.example/verify",
    real: "https://meridian-secure-verify.com/login?id=88213",
    phish: true,
    signals: [
      "The sender domain (meridian-secure-verify.com) is not the bank's own domain.",
      "The link text shows one address but the real destination is another.",
      "A 24-hour deadline is used to make you act before you think.",
      'Generic greeting: "Dear customer", not your name.',
    ],
  },
  {
    id: "meridian-pw",
    from: "Meridian Bank",
    addr: "noreply@meridianbank.example",
    subj: "Your password was changed",
    body: [
      "Hello Amaka,",
      "The password for your Meridian Bank online account was changed today at 14:12. If this was you, no action is needed.",
      'If it was not you, open the Meridian Bank app or type our website address yourself and use "Report a problem".',
    ],
    label: "",
    real: "",
    phish: false,
    signals: [
      "Sender domain matches the bank's own domain.",
      "No link or attachment: it tells you to open the app yourself.",
      "Uses your name and a specific time you can check.",
      "No threat and no deadline.",
    ],
  },
  {
    id: "swiftparcel",
    from: "SwiftParcel Delivery",
    addr: "track@swiftparcel-ng.delivery-fees.co",
    subj: "Parcel on hold: pay ₦850 redelivery fee",
    body: [
      "We could not deliver your parcel (ref SP-40918). Pay a ₦850 redelivery fee today or it will be returned to sender.",
    ],
    label: "Pay ₦850 now",
    real: "https://delivery-fees.co/pay?ref=SP-40918",
    phish: true,
    signals: [
      'The real domain is delivery-fees.co; "swiftparcel-ng" is only a subdomain used to look official.',
      "A small fee is a common way to collect your card details.",
      "You did not say you were expecting a parcel.",
      "Pressure: pay today or lose the parcel.",
    ],
  },
  {
    id: "ceo-giftcards",
    from: "Dr. Ifeoma Okeke (CEO)",
    addr: "ifeoma.okeke.ceo@mailbox-secure.net",
    subj: "Quick favour, are you at your desk?",
    body: [
      "I am in a meeting and cannot take calls. I need 5 gift cards of ₦50,000 each for a client today. I will reimburse you. Keep this between us.",
    ],
    label: "",
    real: "",
    phish: true,
    signals: [
      "The display name is the CEO's but the address is an unrelated outside domain.",
      "Asks for gift cards, which are hard to trace or recover.",
      "Says she cannot be called, so you cannot verify the request.",
      'Secrecy ("keep this between us") is a manipulation tactic.',
    ],
  },
  {
    id: "kora-books",
    from: "Kora Books",
    addr: "orders@korabooks.example",
    subj: "Receipt for order #20418",
    body: [
      "Thanks for your order, Tunde. Your receipt is below. Nothing is needed from you.",
      "2 × Paperback · ₦9,800 total. Estimated delivery: Friday.",
    ],
    label: "View order in your account",
    real: "https://korabooks.example/account/orders/20418",
    phish: false,
    signals: [
      "Sender and link share the same domain.",
      "You placed this order and the amount matches what you paid.",
      "It asks for no password, payment or personal details.",
      "No urgency; the link goes to your own account page.",
    ],
  },
  {
    id: "hr-payroll",
    from: "HR Department",
    addr: "hr-payroll@company-staffportal.org",
    subj: "Updated salary schedule: open attachment",
    body: [
      "Please find the revised salary schedule attached. Open the file and sign in with your staff email to view your figures.",
    ],
    label: "Salary_Schedule_2026.html",
    real: "An .html attachment that opens a fake sign-in page",
    phish: true,
    signals: [
      "An .html attachment is unusual for HR and can show a fake login page.",
      "Asks you to sign in to view a document, a classic credential harvest.",
      "The sender domain is not your company's domain.",
      "Salary information is a strong lure because everyone is curious.",
    ],
  },
];

export default function PhishingDrill() {
  const [answers, setAnswers] = useState<Array<boolean | null>>(() =>
    Array(MESSAGES.length).fill(null)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [inspectingLink, setInspectingLink] = useState(false);

  const current = MESSAGES[currentIdx];
  const currentAnswer = answers[currentIdx];
  const isCorrect = currentAnswer !== null && currentAnswer === current.phish;

  const answeredCount = answers.filter((value) => value !== null).length;
  const correctCount = answers.filter(
    (value, index) => value !== null && value === MESSAGES[index].phish
  ).length;

  const scoreText =
    answeredCount === MESSAGES.length
      ? `Final score: ${correctCount} of ${MESSAGES.length}`
      : `${answeredCount} of ${MESSAGES.length} answered${
          answeredCount > 0 ? ` · ${correctCount} correct` : ""
        }`;

  const findNextUnanswered = (list: Array<boolean | null>, from: number) => {
    const after = list.findIndex((value, index) => value === null && index > from);
    if (after > -1) return after;
    return list.findIndex((value) => value === null);
  };

  const nextUnansweredIdx = findNextUnanswered(answers, currentIdx);

  const selectMessage = (index: number) => {
    setCurrentIdx(index);
    setInspectingLink(false);
  };

  const submitAnswer = (calledPhishing: boolean) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = calledPhishing;
      return next;
    });
    setInspectingLink(false);
  };

  const restartDrill = () => {
    setAnswers(Array(MESSAGES.length).fill(null));
    setCurrentIdx(0);
    setInspectingLink(false);
  };

  return (
    <section className={`c24-band ${styles.phishBand}`} id="phish">
      <div className="c24-wrap">
        <h2 className="c24-sec-title" data-c24-rv="">
          Phishing{" "}
          <mark className="c24-hl" data-c24-hl="">
            drill
          </mark>
        </h2>
        <p className="c24-sec-sub" data-c24-rv="">
          Six messages in a practice inbox. Decide which are phishing, then read
          the signals you may have missed. Every sender, bank and shop is
          fictional.
        </p>

        <div className={styles.sim}>
          <ul
            className={styles.inbox}
            aria-label="Practice inbox"
            data-c24-rv=""
          >
            {MESSAGES.map((message, index) => {
              const userAnswer = answers[index];
              const ok = userAnswer !== null && userAnswer === message.phish;

              return (
                <li key={message.id} className={styles.inboxItem}>
                  <button
                    type="button"
                    className={styles.inboxBtn}
                    aria-current={index === currentIdx ? "true" : undefined}
                    onClick={() => selectMessage(index)}
                  >
                    <span className={styles.from}>
                      <span>{message.from}</span>
                      {userAnswer !== null && (
                        <span
                          className={`${styles.res} ${
                            ok ? styles.resRight : styles.resWrong
                          }`}
                        >
                          {ok ? "Correct" : "Missed"}
                        </span>
                      )}
                    </span>
                    <span className={styles.subj}>{message.subj}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className={styles.panel} aria-live="polite" data-c24-rv="">
            <div className={styles.panelHead}>
              <h3>Message</h3>
              <span className={styles.score}>{scoreText}</span>
            </div>

            <div
              key={`${current.id}-${currentAnswer === null ? "open" : "done"}`}
              className={`${styles.panelBody} ${styles.swap}`}
            >
              <dl className={styles.mailMeta}>
                <dt>From</dt>
                <dd>
                  {current.from} &lt;{current.addr}&gt;
                </dd>
                <dt>Subject</dt>
                <dd>{current.subj}</dd>
              </dl>

              <div className={styles.mailBody}>
                {current.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}

                {current.label && (
                  <div>
                    <span className={styles.fakeLink}>{current.label}</span>
                    {inspectingLink && currentAnswer === null && (
                      <div className={styles.urlPeek}>
                        Link goes to: {current.real}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {currentAnswer === null ? (
                <div className={styles.actions}>
                  <button
                    type="button"
                    className="c24-btn c24-btn-dark"
                    onClick={() => submitAnswer(true)}
                  >
                    Phishing
                  </button>
                  <button
                    type="button"
                    className="c24-btn"
                    onClick={() => submitAnswer(false)}
                  >
                    Legitimate
                  </button>
                  {current.label && (
                    <button
                      type="button"
                      className="c24-btn c24-btn-sm"
                      aria-expanded={inspectingLink}
                      onClick={() => setInspectingLink((prev) => !prev)}
                    >
                      {inspectingLink ? "Hide link" : "Inspect link"}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div
                    className={`${styles.reveal} ${
                      isCorrect ? styles.revealGood : styles.revealBad
                    }`}
                  >
                    <h4>
                      {isCorrect ? "Correct: " : "Not quite: "}this message is{" "}
                      {current.phish ? "phishing" : "legitimate"}.
                    </h4>
                    <ul>
                      {current.signals.map((signal) => (
                        <li key={signal}>{signal}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.actions}>
                    {current.label && current.real && (
                      <span className={styles.score}>
                        Real destination: {current.real}
                      </span>
                    )}
                    {nextUnansweredIdx > -1 ? (
                      <button
                        type="button"
                        className="c24-btn c24-btn-dark"
                        onClick={() => selectMessage(nextUnansweredIdx)}
                      >
                        Next unanswered
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="c24-btn"
                        onClick={restartDrill}
                      >
                        Restart drill
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}