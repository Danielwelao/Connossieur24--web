import styles from "./StoryAndTimeline.module.css";

const STORY_STEPS = [
  {
    number: "MOMENT 1 OF 4",
    title: "The alert arrives",
    body: "An urgent message copies a bank's tone and threatens to restrict your account. The goal is to make you act before you think.",
    action: "Do not tap the link. Open your bank's app yourself.",
  },
  {
    number: "MOMENT 2 OF 4",
    title: "The link looks right",
    body: "The address is built to pass a quick glance. A lookalike domain is a different website, even when it contains the bank's name.",
    action:
      "Check the domain before the first single slash. If it is not the bank's own, leave.",
  },
  {
    number: "MOMENT 3 OF 4",
    title: "The code is the key",
    body: "The attacker triggers a real login and asks you to read out or forward the one-time code. That code is what lets them in.",
    action:
      "Never share a one-time code with anyone, however friendly they sound.",
  },
  {
    number: "MOMENT 4 OF 4",
    title: "Money moves fast",
    body: "With access, transfers can leave in minutes. The sooner you notice, the more you can recover.",
    action:
      "Turn on instant alerts and transfer limits, and call your bank's official number at once.",
  },
] as const;

export default function ScamStorySection() {
  return (
    <section className="c24-band" id="story">
      <div className="c24-wrap">
        <h2 className="c24-sec-title" data-c24-rv="">
          How a scam{" "}
          <mark className="c24-hl" data-c24-hl="">
            unfolds
          </mark>
        </h2>
        <p className="c24-sec-sub" data-c24-rv="">
          Four moments, in the order most attacks run. Scroll through and notice
          where you could have stopped it.
        </p>

        <div className={styles.story}>
          <div className={styles.vcol}>
            <div className={styles.stageV} aria-hidden="true">
              <div
                className={styles.scene}
                data-story-scene="0"
                data-active="true"
              >
                <div className={styles.scPhone}>
                  <div className={styles.pHead}>
                    <div className={styles.pAv}>M</div>
                    <div>
                      <b>Meridian Bank</b>
                      <small>Text message · now</small>
                    </div>
                  </div>
                  <div className={styles.bubble}>
                    URGENT: your account will be restricted in 24 hours. Verify
                    now: <u>meridian-secure-verify.com/login</u>
                  </div>
                  <div className={styles.pTime}>Sent from an unknown number</div>
                  <span className={`${styles.scTag} ${styles.scTag1}`}>
                    Fake deadline
                  </span>
                  <span className={`${styles.scTag} ${styles.scTag2}`}>
                    Unknown sender
                  </span>
                </div>
              </div>

              <div className={styles.scene} data-story-scene="1">
                <div className={styles.scBrowser}>
                  <div className={styles.scBrowserTop}>
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className={styles.scBrowserBody}>
                    <div className={`${styles.addr} ${styles.addrOk}`}>
                      <small>The real address</small>
                      https://www.
                      <span className={styles.dm}>meridianbank.example</span>
                      /login
                    </div>
                    <div className={`${styles.addr} ${styles.addrNo}`}>
                      <small>The lookalike</small>
                      https://
                      <span className={styles.dm}>
                        meridian-secure-verify.com
                      </span>
                      /login
                    </div>
                    <p className={styles.note}>
                      Read the domain, the part just before the first single
                      slash. Everything else can be made to look right.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.scene} data-story-scene="2">
                <div className={styles.scChat}>
                  <div className={`${styles.chatBubble} ${styles.chatIn}`}>
                    Hi, I sent my verification code to your number by mistake.
                    Please forward it to me?
                  </div>
                  <div className={styles.chatOtp}>
                    Meridian verification code. Do not share it.
                    <b>482 913</b>
                  </div>
                  <div className={`${styles.chatBubble} ${styles.chatOut}`}>
                    Sure, here it is: 482913
                  </div>
                  <span className={styles.chatWarn}>
                    Never share a one-time code
                  </span>
                </div>
              </div>

              <div className={styles.scene} data-story-scene="3">
                <div className={styles.scBank} id="bank" data-go="true">
                  <small>Example account</small>
                  <div className={styles.scBal}>
                    ₦<span id="bal">245,000</span>
                  </div>
                  <div className={styles.scTx}>
                    <span>Transfer out</span>
                    <b>−₦120,000</b>
                  </div>
                  <div className={styles.scTx}>
                    <span>Transfer out</span>
                    <b>−₦80,000</b>
                  </div>
                  <div className={styles.scTx}>
                    <span>Transfer out</span>
                    <b>−₦43,800</b>
                  </div>
                </div>
              </div>

              <div className={styles.vdots}>
                {[0, 1, 2, 3].map((index) => (
                  <i
                    key={index}
                    className={styles.vdot}
                    data-story-dot={index}
                    data-active={index === 0 ? "true" : undefined}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={styles.steps}>
            {STORY_STEPS.map((step, index) => (
              <article
                key={step.number}
                className={styles.step}
                data-story-step={index}
                data-active={index === 0 ? "true" : undefined}
              >
                <span className={styles.stepNum}>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <div className={styles.stepDo}>
                  <b>What to do</b>
                  {step.action}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}