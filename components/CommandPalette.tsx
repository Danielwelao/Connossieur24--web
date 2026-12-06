"use client";

import { KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./CommandPalette.module.css";

interface PaletteItem {
  id: string;
  label: string;
  target: string;
  category: string;
}

const PALETTE_ITEMS: readonly PaletteItem[] = [
  { id: "lab", label: "Password lab", target: "#lab", category: "Simulator" },
  {
    id: "phish",
    label: "Phishing drill",
    target: "#phish",
    category: "Simulator",
  },
  {
    id: "programme",
    label: "30-day programme",
    target: "#programme",
    category: "Curriculum",
  },
  {
    id: "glossary",
    label: "Glossary",
    target: "#glossary",
    category: "Reference",
  },
  {
    id: "story",
    label: "How a scam unfolds",
    target: "#story",
    category: "Story",
  },
  {
    id: "timeline",
    label: "SIM swap timeline",
    target: "#timeline",
    category: "Timeline",
  },
  {
    id: "audience",
    label: "Who it is for",
    target: "#audience",
    category: "Audience",
  },
  { id: "trust", label: "How it works", target: "#trust", category: "Trust" },
  {
    id: "join",
    label: "Join the programme",
    target: "#join",
    category: "Sign up",
  },
  {
    id: "theme",
    label: "Switch light or dark theme",
    target: "theme",
    category: "Action",
  },
  {
    id: "reset",
    label: "Reset programme progress",
    target: "reset",
    category: "Action",
  },
];

export default function CommandPalette() {
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return PALETTE_ITEMS;
    return PALETTE_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
    );
  }, [query]);

  const safeActiveIndex =
    filteredItems.length === 0
      ? -1
      : Math.min(activeIndex, filteredItems.length - 1);

  const closePalette = useCallback((restoreFocus = true) => {
    setIsOpen(false);
    if (restoreFocus && lastFocusedRef.current) {
      const target = lastFocusedRef.current;
      requestAnimationFrame(() => {
        target.focus();
      });
    }
  }, []);

  const openPalette = useCallback(() => {
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setQuery("");
    setActiveIndex(0);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleCustomOpen = () => openPalette();

    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isOpen) {
          closePalette(true);
        } else {
          openPalette();
        }
        return;
      }

      if (event.key === "/" && !isOpen) {
        const active = document.activeElement;
        const isEditable =
          active instanceof HTMLElement &&
          (active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.tagName === "SELECT" ||
            active.isContentEditable);

        if (!isEditable) {
          event.preventDefault();
          openPalette();
        }
      }
    };

    window.addEventListener("c24:open-palette", handleCustomOpen);
    document.addEventListener("keydown", handleGlobalKeyDown);

    return () => {
      window.removeEventListener("c24:open-palette", handleCustomOpen);
      document.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [isOpen, openPalette, closePalette]);

  const runItem = useCallback(
    (item: PaletteItem) => {
      if (item.target === "theme") {
        closePalette(true);
        window.dispatchEvent(new CustomEvent("c24:toggle-theme"));
        return;
      }

      if (item.target === "reset") {
        closePalette(true);
        try {
          localStorage.removeItem("c24-done");
        } catch {
          // Ignore storage errors.
        }
        window.dispatchEvent(new CustomEvent("c24:reset"));
        return;
      }

      closePalette(false);

      if (pathname !== "/") {
        router.push(`/${item.target}`);
        return;
      }

      const section = document.querySelector(item.target);
      if (section instanceof HTMLElement) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        section.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }
    },
    [closePalette, pathname, router]
  );

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePalette(true);
      return;
    }

    if (event.key === "Tab") {
      const focusables = [inputRef.current, closeBtnRef.current].filter(
        (el): el is HTMLInputElement | HTMLButtonElement => el !== null
      );
      if (focusables.length === 0) return;

      event.preventDefault();
      const currentIdx = focusables.indexOf(
        document.activeElement as HTMLInputElement | HTMLButtonElement
      );
      const nextIdx = event.shiftKey
        ? (currentIdx - 1 + focusables.length) % focusables.length
        : (currentIdx + 1) % focusables.length;
      focusables[nextIdx].focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      }
    } else if (event.key === "Home") {
      if (document.activeElement !== inputRef.current) {
        event.preventDefault();
        setActiveIndex(0);
      }
    } else if (event.key === "End") {
      if (document.activeElement !== inputRef.current) {
        event.preventDefault();
        setActiveIndex(Math.max(0, filteredItems.length - 1));
      }
    } else if (
      event.key === "Enter" &&
      document.activeElement === inputRef.current
    ) {
      event.preventDefault();
      if (safeActiveIndex >= 0 && filteredItems[safeActiveIndex]) {
        runItem(filteredItems[safeActiveIndex]);
      }
    }
  };

  if (!isOpen) return null;

  const activeOptionId =
    safeActiveIndex >= 0 && filteredItems[safeActiveIndex]
      ? `cp-opt-${filteredItems[safeActiveIndex].id}`
      : undefined;

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closePalette(true);
        }
      }}
    >
      <div
        className={styles.box}
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        onKeyDown={handleDialogKeyDown}
      >
        <input
          ref={inputRef}
          id="cp-in"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls="cp-list"
          aria-activedescendant={activeOptionId}
          placeholder="Jump to a section or action"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          className={styles.input}
        />

        <ul id="cp-list" role="listbox" className={styles.list}>
          {filteredItems.length === 0 ? (
            <li className={styles.empty} role="option" aria-selected="false">
              No matches
            </li>
          ) : (
            filteredItems.map((item, index) => (
              <li
                key={item.id}
                id={`cp-opt-${item.id}`}
                role="option"
                aria-selected={index === safeActiveIndex}
                className={styles.option}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => runItem(item)}
              >
                <span>{item.label}</span>
                <small>{item.category}</small>
              </li>
            ))
          )}
        </ul>

        <div className={styles.foot}>
          <span>Up and down to move · Enter to open · Esc to close</span>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={() => closePalette(true)}
          >
            Esc
          </button>
        </div>
      </div>
    </div>
  );
}