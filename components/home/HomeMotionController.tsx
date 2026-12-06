"use client";

import { useEffect, useSyncExternalStore } from "react";

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number }
  ) => number;
  cancelIdleCallback?: (id: number) => void;
};

function formatNaira(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export default function HomeMotionController() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    let disposed = false;
    let initialized = false;
    let cleanupInner: (() => void) | null = null;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const initMotion = () => {
      if (disposed || initialized) return;
      initialized = true;

      window.removeEventListener("scroll", onEarlyScroll);

      const root = document.documentElement;
      const supportsObserver = "IntersectionObserver" in window;
      const timeouts: number[] = [];
      let scrollRaf = 0;
      let balanceRaf = 0;

      // 1. Tile pointer spotlight (skip when reduced motion is preferred)
      const tileCleanupFns: Array<() => void> = [];
      if (!reducedMotion) {
        const tiles = document.querySelectorAll<HTMLElement>("[data-c24-tile]");
        tiles.forEach((tile) => {
          const onPointerMove = (event: PointerEvent) => {
            const rect = tile.getBoundingClientRect();
            tile.style.setProperty("--mx", `${event.clientX - rect.left}px`);
            tile.style.setProperty("--my", `${event.clientY - rect.top}px`);
          };
          tile.addEventListener("pointermove", onPointerMove);
          tileCleanupFns.push(() => {
            tile.removeEventListener("pointermove", onPointerMove);
            tile.style.removeProperty("--mx");
            tile.style.removeProperty("--my");
          });
        });
      }

      // 2. Gather section nodes
      const scrubEl = document.getElementById("scrub");
      const scrubWords = scrubEl
        ? Array.from(scrubEl.querySelectorAll<HTMLElement>("[data-scrub-word]"))
        : [];
      const scrubMarks = scrubEl
        ? Array.from(scrubEl.querySelectorAll<HTMLElement>("[data-scrub-mark]"))
        : [];

      const storySteps = Array.from(
        document.querySelectorAll<HTMLElement>("[data-story-step]")
      );
      const storyScenes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-story-scene]")
      );
      const storyDots = Array.from(
        document.querySelectorAll<HTMLElement>("[data-story-dot]")
      );
      const bankEl = document.getElementById("bank");
      const balanceEl = document.getElementById("bal");

      const tlEl = document.getElementById("tl");
      const tlTrack =
        tlEl?.querySelector<HTMLElement>("[data-tl-track]") ?? null;
      const tlItems = tlEl
        ? Array.from(tlEl.querySelectorAll<HTMLElement>("[data-tl-item]"))
        : [];

      const parallaxEls = Array.from(
        document.querySelectorAll<HTMLElement>("[data-c24-parallax]")
      );

      const setScrubCount = (count: number) => {
        scrubWords.forEach((word, index) => {
          if (index < count) {
            word.setAttribute("data-on", "true");
          } else {
            word.removeAttribute("data-on");
          }
        });

        scrubMarks.forEach((mark) => {
          const firstWord = mark.querySelector<HTMLElement>("[data-scrub-word]");
          const firstIndex = firstWord ? scrubWords.indexOf(firstWord) : -1;
          if (firstIndex > -1 && firstIndex < count) {
            mark.setAttribute("data-on", "true");
          } else {
            mark.removeAttribute("data-on");
          }
        });
      };

      const startBalanceCount = () => {
        if (!bankEl || !balanceEl) return;
        cancelAnimationFrame(balanceRaf);
        bankEl.setAttribute("data-go", "true");

        let startTime: number | null = null;
        const stepFrame = (timestamp: number) => {
          if (startTime === null) startTime = timestamp;
          const progress = Math.min(1, (timestamp - startTime) / 1500);
          const eased = 1 - Math.pow(1 - progress, 3);
          balanceEl.textContent = formatNaira(
            245000 - (245000 - 1200) * eased
          );
          if (progress < 1) {
            balanceRaf = requestAnimationFrame(stepFrame);
          }
        };

        balanceRaf = requestAnimationFrame(stepFrame);
      };

      const resetBalance = () => {
        if (!bankEl || !balanceEl) return;
        cancelAnimationFrame(balanceRaf);
        bankEl.removeAttribute("data-go");
        balanceEl.textContent = "245,000";
      };

      const showStoryScene = (
        activeIndex: number,
        keepAllStepsOpaque: boolean
      ) => {
        storySteps.forEach((step, index) => {
          if (keepAllStepsOpaque || index === activeIndex) {
            step.setAttribute("data-active", "true");
          } else {
            step.removeAttribute("data-active");
          }
        });

        storyScenes.forEach((scene, index) => {
          if (index === activeIndex) {
            scene.setAttribute("data-active", "true");
          } else {
            scene.removeAttribute("data-active");
          }
        });

        storyDots.forEach((dot, index) => {
          if (index === activeIndex) {
            dot.setAttribute("data-active", "true");
          } else {
            dot.removeAttribute("data-active");
          }
        });

        if (activeIndex === 3) {
          if (reducedMotion) {
            bankEl?.setAttribute("data-go", "true");
            if (balanceEl) balanceEl.textContent = "1,200";
          } else {
            startBalanceCount();
          }
        } else if (!reducedMotion) {
          resetBalance();
        }
      };

      // 3. Reduced-motion or no-IntersectionObserver path
      if (reducedMotion || !supportsObserver) {
        root.classList.remove("c24-anim");
        root.style.removeProperty("--py");
        setScrubCount(scrubWords.length);

        tlEl?.style.setProperty("--tp", "1");
        tlItems.forEach((item) => item.setAttribute("data-active", "true"));
        parallaxEls.forEach((el) => el.style.removeProperty("--pp"));

        storySteps.forEach((step) => step.setAttribute("data-active", "true"));
        bankEl?.setAttribute("data-go", "true");
        if (balanceEl) balanceEl.textContent = "1,200";

        let calmStoryObserver: IntersectionObserver | null = null;
        if (supportsObserver && storySteps.length > 0) {
          calmStoryObserver = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  const idx = Number(
                    entry.target.getAttribute("data-story-step") ?? "0"
                  );
                  showStoryScene(idx, true);
                }
              }
            },
            { rootMargin: "-42% 0px -42% 0px" }
          );
          storySteps.forEach((step) => calmStoryObserver?.observe(step));
        }

        cleanupInner = () => {
          calmStoryObserver?.disconnect();
          tileCleanupFns.forEach((fn) => fn());
        };
        return;
      }

      // 4. Full motion path — strictly batch DOM reads before writes
      const revealNodes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-c24-rv]")
      );
      const vh = window.innerHeight;
      const revealTops = revealNodes.map(
        (el) => el.getBoundingClientRect().top
      );

      root.classList.add("c24-anim");
      resetBalance();

      const parentCounts = new Map<Element, number>();
      const preRevealNodes: HTMLElement[] = [];

      revealNodes.forEach((el, index) => {
        const parent = el.parentElement;
        if (parent) {
          const count = parentCounts.get(parent) ?? 0;
          parentCounts.set(parent, count + 1);
          el.style.setProperty("--i", String(Math.min(count, 5)));
        }
        el.classList.add("c24-rv");
        if (revealTops[index] > vh * 0.92) {
          el.classList.add("c24-pre");
          preRevealNodes.push(el);
        }
      });

      const revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target as HTMLElement;
            revealObserver.unobserve(el);
            el.classList.remove("c24-pre");
            const timerId = window.setTimeout(() => {
              el.classList.remove("c24-rv");
              el.style.removeProperty("--i");
            }, 1400);
            timeouts.push(timerId);
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );

      preRevealNodes.forEach((el) => revealObserver.observe(el));

      const headingHighlights = Array.from(
        document.querySelectorAll<HTMLElement>("[data-c24-hl]")
      );
      const highlightObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target as HTMLElement;
            highlightObserver.unobserve(el);
            const timerId = window.setTimeout(() => {
              el.setAttribute("data-on", "true");
            }, 350);
            timeouts.push(timerId);
          }
        },
        { threshold: 0.6 }
      );

      headingHighlights.forEach((el) => highlightObserver.observe(el));

      const storyObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const idx = Number(
              entry.target.getAttribute("data-story-step") ?? "0"
            );
            showStoryScene(idx, false);
          }
        },
        { rootMargin: "-42% 0px -42% 0px" }
      );

      storySteps.forEach((step) => storyObserver.observe(step));

      const updateScrollFrame = () => {
        scrollRaf = 0;
        const viewHeight = window.innerHeight;
        const scrollY = window.scrollY;

        const scrubRect =
          scrubEl && scrubWords.length > 0
            ? scrubEl.getBoundingClientRect()
            : null;
        const tlRect =
          tlEl && tlTrack && tlItems.length > 0
            ? tlTrack.getBoundingClientRect()
            : null;
        const parallaxOffsets = parallaxEls.map((el) => {
          const parent = el.parentElement;
          if (!parent) return null;
          const box = parent.getBoundingClientRect();
          return Math.max(
            -44,
            Math.min(44, -(box.top + box.height / 2 - viewHeight / 2) * 0.06)
          ).toFixed(1);
        });

        if (scrubRect) {
          const progress = Math.max(
            0,
            Math.min(
              1,
              (viewHeight * 0.85 - scrubRect.top) /
                (scrubRect.height + viewHeight * 0.45)
            )
          );
          setScrubCount(Math.round(progress * scrubWords.length));
        }

        if (scrollY < viewHeight * 1.2) {
          root.style.setProperty("--py", String(scrollY));
        }

        if (tlEl && tlRect) {
          const progress = Math.max(
            0,
            Math.min(
              1,
              (viewHeight * 0.72 - tlRect.top) /
                (tlRect.height * 0.9 + viewHeight * 0.1)
            )
          );
          tlEl.style.setProperty("--tp", String(progress));

          const denom = Math.max(1, tlItems.length - 1);
          tlItems.forEach((item, index) => {
            if (progress >= (index / denom) * 0.92 + 0.03) {
              item.setAttribute("data-active", "true");
            } else {
              item.removeAttribute("data-active");
            }
          });
        }

        parallaxEls.forEach((el, index) => {
          const offset = parallaxOffsets[index];
          if (offset !== null) {
            el.style.setProperty("--pp", offset);
          }
        });
      };

      const requestScrollUpdate = () => {
        if (!scrollRaf) {
          scrollRaf = requestAnimationFrame(updateScrollFrame);
        }
      };

      window.addEventListener("scroll", requestScrollUpdate, { passive: true });
      window.addEventListener("resize", requestScrollUpdate, { passive: true });
      if (window.scrollY > 0) {
        requestScrollUpdate();
      }

      cleanupInner = () => {
        window.removeEventListener("scroll", requestScrollUpdate);
        window.removeEventListener("resize", requestScrollUpdate);
        cancelAnimationFrame(scrollRaf);
        cancelAnimationFrame(balanceRaf);
        timeouts.forEach((id) => window.clearTimeout(id));
        revealObserver.disconnect();
        highlightObserver.disconnect();
        storyObserver.disconnect();
        tileCleanupFns.forEach((fn) => fn());

        root.classList.remove("c24-anim");
        root.style.removeProperty("--py");
        revealNodes.forEach((el) => {
          el.classList.remove("c24-pre", "c24-rv");
          el.style.removeProperty("--i");
        });
        parallaxEls.forEach((el) => el.style.removeProperty("--pp"));
      };
    };

    const onEarlyScroll = () => initMotion();
    window.addEventListener("scroll", onEarlyScroll, {
      passive: true,
      once: true,
    });

    const idleWindow = window as IdleWindow;
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleId = idleWindow.requestIdleCallback(initMotion, { timeout: 1200 });
    } else {
      timeoutId = window.setTimeout(initMotion, 200);
    }

    return () => {
      disposed = true;
      window.removeEventListener("scroll", onEarlyScroll);
      if (idleId !== null && typeof idleWindow.cancelIdleCallback === "function") {
        idleWindow.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      cleanupInner?.();
    };
  }, [reducedMotion]);

  return null;
}