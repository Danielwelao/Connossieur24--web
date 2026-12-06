"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

const NAV_ITEMS = [
  { id: "lab", label: "Password lab", href: "/#lab" },
  { id: "phish", label: "Phishing drill", href: "/#phish" },
  { id: "programme", label: "Programme", href: "/#programme" },
  { id: "glossary", label: "Glossary", href: "/#glossary" },
] as const;

type ThemeValue = "light" | "dark";

const emptySubscribe = () => () => {};

function getShortcutSnapshot(): string {
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ||
    navigator.platform ||
    "";
  return /Mac|iPhone|iPad/i.test(platform) ? "⌘K" : "Ctrl K";
}

function getShortcutServerSnapshot(): string {
  return "Ctrl K";
}

export default function Navbar() {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const shortcutLabel = useSyncExternalStore(
    emptySubscribe,
    getShortcutSnapshot,
    getShortcutServerSnapshot
  );

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const currentAttr = root.getAttribute("data-theme");
    const current: ThemeValue =
      currentAttr === "dark" || currentAttr === "light"
        ? currentAttr
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    const next: ThemeValue = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("c24-theme", next);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, []);

  useEffect(() => {
    const handleToggleEvent = () => toggleTheme();
    window.addEventListener("c24:toggle-theme", handleToggleEvent);
    return () => {
      window.removeEventListener("c24:toggle-theme", handleToggleEvent);
    };
  }, [toggleTheme]);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        scrollable > 0
          ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))
          : 0;
      bar.style.width = `${pct}%`;
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const targets = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0 || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          } else {
            setActiveId((prev) => (prev === entry.target.id ? null : prev));
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  const visibleActiveId = pathname === "/" ? activeId : null;

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent("c24:open-palette"));
  };

  return (
    <header className={styles.bar}>
      <div className={`c24-wrap ${styles.inner}`}>
        <Link
          className={styles.brand}
          href="/"
          aria-label="Connossieur24 home"
        >
          <Image
            src="/branding/logo-light.png"
            alt="Connossieur24"
            width={1170}
            height={213}
            sizes="154px"
            priority
            className={`${styles.logo} c24-logo-light`}
          />
          <Image
            src="/branding/logo-dark.png"
            alt=""
            aria-hidden="true"
            width={1542}
            height={307}
            sizes="141px"
            className={`${styles.logo} c24-logo-dark`}
          />
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={styles.navLink}
              aria-current={visibleActiveId === item.id ? "true" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          id="cmdk"
          type="button"
          className={styles.kbdBtn}
          aria-label="Jump to a section or action"
          onClick={openPalette}
        >
          <span>Jump to</span>
          <kbd className={styles.kbd} aria-hidden="true">
            {shortcutLabel}
          </kbd>
        </button>

        <button
          id="theme"
          type="button"
          className={styles.iconBtn}
          aria-label="Switch colour theme"
          onClick={toggleTheme}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </button>

        <Link
          className={`c24-btn c24-btn-sun c24-btn-sm ${styles.cta}`}
          href="/#join"
        >
          Join free
        </Link>
      </div>

      <div
        ref={progressRef}
        className={styles.scrollProgress}
        aria-hidden="true"
      />
    </header>
  );
}