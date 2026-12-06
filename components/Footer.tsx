import Link from "next/link";
import Image from "next/image";
import FooterSubscribeForm from "./FooterSubscribeForm";
import styles from "./Footer.module.css";

const PLATFORM_LINKS = [
  { href: "/october", label: "30 Days of Cyber" },
  { href: "/simulator", label: "Threat Simulator" },
  { href: "/glossary", label: "Glossary" },
  { href: "/blog", label: "Blog" },
] as const;

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/security", label: "Security Policy" },
] as const;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="c24-wrap">
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link
              href="/"
              className={styles.brandLink}
              aria-label="Connossieur24 home"
            >
              <Image
                src="/branding/logo-dark.png"
                alt="Connossieur24"
                width={1542}
                height={307}
                sizes="151px"
                className={styles.logo}
              />
            </Link>
            <p className={styles.tagline}>
              Building a digitally secure society where individuals and
              organizations have the knowledge to navigate the digital world
              safely.
            </p>
            <a
              href="mailto:connossieur24@yahoo.com"
              className={styles.contact}
            >
              connossieur24@yahoo.com
            </a>
          </div>

          <nav aria-label="Platform">
            <h2 className={styles.heading}>Platform</h2>
            <ul className={styles.linkList}>
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal and Compliance">
            <h2 className={styles.heading}>Legal &amp; Compliance</h2>
            <ul className={styles.linkList}>
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={styles.heading}>Stay Informed</h2>
            <p className={styles.formCopy}>
              Get practical security tips delivered to your inbox.
            </p>
            <FooterSubscribeForm />
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.legalNote}>
            © {year} Connossieur24. Educational content, not legal or
            professional security advice.
          </p>

          <div className={styles.socials}>
            <a
              href="https://x.com/connossieur24/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="Connossieur24 on X"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
              </svg>
            </a>

            <a
              href="https://instagram.com/connossieur24/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="Connossieur24 on Instagram"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>

            <a
              href="https://tiktok.com/@connossieur24"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="Connossieur24 on TikTok"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a3 3 0 0 1-3-3" />
              </svg>
            </a>
          </div>

          <p className={styles.location}>Nigeria</p>
        </div>
      </div>
    </footer>
  );
}