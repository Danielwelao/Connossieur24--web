"use client";

import { useMemo, useState } from "react";
import styles from "./InteractiveTools.module.css";

const GLOSSARY_TERMS: ReadonlyArray<readonly [string, string]> = [
  [
    "Phishing",
    "A message that pretends to be a trusted sender to make you click a link, open a file or give up a password.",
  ],
  [
    "Smishing",
    "Phishing sent by SMS or a chat app instead of email.",
  ],
  [
    "Vishing",
    "Phishing by phone call, often with a caller who claims to be from your bank.",
  ],
  [
    "SIM swap",
    "When an attacker moves your phone number to a SIM they control, so they receive your calls and SMS codes.",
  ],
  [
    "Two-step login (2FA)",
    "A second proof, such as a code from an app, required in addition to your password.",
  ],
  [
    "Authenticator app",
    "An app that generates short-lived login codes on your own device.",
  ],
  [
    "Password manager",
    "A tool that creates and stores unique passwords, protected by one strong master passphrase.",
  ],
  [
    "Credential stuffing",
    "Trying passwords leaked from one site on many other sites, hoping you reused them.",
  ],
  [
    "Data breach",
    "An incident in which an organisation's stored data, such as emails and password hashes, is exposed.",
  ],
  [
    "Hash",
    "A one-way scrambled form of a password that a service stores instead of the password itself.",
  ],
  [
    "Salting",
    "Adding a random value to each password before hashing so identical passwords do not produce identical hashes.",
  ],
  [
    "Social engineering",
    "Manipulating a person, rather than a computer, into handing over access or money.",
  ],
  [
    "Malware",
    "Software designed to damage a device or steal data, including ransomware and spyware.",
  ],
  [
    "Ransomware",
    "Malware that locks your files and demands payment to unlock them.",
  ],
  [
    "Business email compromise",
    "Fraud in which an attacker poses as an executive or supplier to redirect a payment.",
  ],
  [
    "VPN",
    "A service that encrypts your connection and routes it through another server. It hides traffic from the local network, not from every threat.",
  ],
];

export default function GlossarySection() {
  const [query, setQuery] = useState("");

  const filteredTerms = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      ([term, definition]) =>
        term.toLowerCase().includes(normalized) ||
        definition.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <section className={`c24-band ${styles.glossaryBand}`} id="glossary">
      <div className="c24-wrap">
        <p className="c24-kicker c24-kicker-brand" data-c24-rv="">
          Reference
        </p>
        <h2 className="c24-sec-title" data-c24-rv="">
          Glossary
        </h2>
        <p className="c24-sec-sub" data-c24-rv="">
          Plain-language definitions of the terms used in the lessons.
        </p>

        <div className={styles.glossTools} data-c24-rv="">
          <input
            id="gq"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search, for example SIM swap"
            aria-label="Search glossary"
            className={styles.glossInput}
          />
        </div>

        {filteredTerms.length > 0 ? (
          <dl className={styles.gloss}>
            {filteredTerms.map(([term, definition]) => (
              <div key={term} className={styles.term}>
                <dt>{term}</dt>
                <dd>{definition}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className={styles.empty} role="status" aria-live="polite">
            No terms match &ldquo;{query}&rdquo;. Try a shorter word.
          </p>
        )}
      </div>
    </section>
  );
}