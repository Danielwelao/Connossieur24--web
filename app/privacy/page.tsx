import type { Metadata } from "next";
import styles from "./PrivacyPolicy.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy · Connossieur24",
  description:
    "How Connossieur24 handles subscriber emails, local browser storage, and external services.",
};

export default function PrivacyPolicy() {
  return (
    <section className={styles.page}>
      <div className="c24-wrap">
        <div className={styles.card}>
          <article className={styles.article}>
            <p className="c24-kicker c24-kicker-brand">Legal</p>
            <h1>Privacy Policy</h1>
            <p className={styles.updated}>Last updated: December 5, 2026</p>

            <p>
              This notice explains what information{" "}
              <strong>Connossieur24</strong> (connossieur24.com) collects,
              what stays on your device, and every external service the site
              uses.
            </p>

            <hr className={styles.rule} />

            <h2>1. What stays in your browser (never sent to us)</h2>
            <ul>
              <li>
                <strong>Password lab:</strong> Runs entirely in your browser.
                Nothing you type is sent to our servers or any third party.
              </li>
              <li>
                <strong>Phishing drill:</strong> Your selections and score stay
                in browser memory only and are never transmitted.
              </li>
              <li>
                <strong>Local browser preferences:</strong> We store your colour
                theme preference (<code>c24-theme</code>) and 30-day programme
                tick-offs (<code>c24-done</code>) in your browser&apos;s{" "}
                <code>localStorage</code>. You can clear them at any time via
                the quick-jump palette (&ldquo;Reset programme progress&rdquo;)
                or your browser settings.
              </li>
            </ul>

            <h2>2. Information we collect when you submit a form</h2>
            <ul>
              <li>
                <strong>Programme sign-up &amp; newsletter:</strong> When you
                submit your email address through the join form or footer form,
                we store your email address and the form source (for example,
                &ldquo;programme&rdquo; or &ldquo;footer&rdquo;) so we can email
                you about the programme and practical security updates.
              </li>
              <li>
                <strong>No user accounts or passwords:</strong> Connossieur24
                does not require account registration, does not collect
                passwords, and does not use social media sign-ins.
              </li>
            </ul>

            <h2>3. External services this site uses</h2>
            <ul>
              <li>
                <strong>Vercel (hosting):</strong> Serves the website and API
                routes and processes standard web request logs (such as IP
                address, user agent, and request timestamps) needed to keep the
                site reliable and secure.
              </li>
              <li>
                <strong>Neon (PostgreSQL database):</strong> Stores subscriber
                email addresses, signup source, and signup timestamps submitted
                through our subscription forms.
              </li>
              <li>
                <strong>Have I Been Pwned (optional breach lookup):</strong> If
                you use the separate email breach scanner endpoint (
                <code>/api/scan</code>) while live lookup is enabled, the email
                address you enter is forwarded server-side to the Have I Been
                Pwned API to check for public data breaches. Scan queries are
                not stored in our database.
              </li>
              <li>
                <strong>Web fonts:</strong> Typefaces are self-hosted at build
                time via Next.js, so your browser does not send font requests to
                Google servers when you visit.
              </li>
              <li>
                <strong>External social links:</strong> Footer links to X,
                Instagram, and TikTok open third-party platforms governed by
                their own privacy policies.
              </li>
            </ul>

            <h2>4. Retention, deletion &amp; contact</h2>
            <p>
              We keep your subscriber email address only until you unsubscribe
              or ask us to delete it. We do not sell or rent email addresses,
              and we do not knowingly collect personal information from children
              under 18 without parental consent.
            </p>
            <p>
              To request access, correction, or deletion of your email address,
              or to ask a privacy question, email{" "}
              <a href="mailto:connossieur24@yahoo.com">
                connossieur24@yahoo.com
              </a>
              .
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}