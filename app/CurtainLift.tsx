"use client";

// ── Curtain lift ────────────────────────────────────────────────────────
// Replaces the old hand-built traveler curtain (999 lines, 3.36s, played on
// every visit, nothing could skip it). Per the redesign brief: the
// kopp-design skill's curtainLift preloader, its own choreography and
// timing, retimed under 2s, played once per visit, any click/scroll/key
// skips straight to the real page.
//
// Adapted from assets/kopp-preloaders.js's `curtainLift` + the `setup()`
// helper in assets/kopp-core.js (same skill), not rebuilt from memory: the
// sequence is the asset's — a flat curtain colour slides up and away, the
// wordmark goes with it but lags and settles at rest, the hero's own copy
// rises in after. Two things changed to fit this codebase: elements are
// built with plain DOM calls instead of the asset's `h("div.kp-x", ...)`
// selector helper (which splits class strings on ".", and this project's
// own classes are plain CSS, not Tailwind, on this file's few nodes — not
// worth pulling in a tiny DSL for), and every duration is compressed to hit
// the "under 2 seconds" requirement which doesn't apply to the asset's own
// reference demo.
//
// The real hero markup stays in the DOM the whole time (data-kp-hero /
// data-kp-media / data-kp-copy / data-kp-line, same contract as the skill's
// other preloaders) — this hook only ever animates it, never replaces it,
// so a visitor with JavaScript off simply sees the hero with no curtain at
// all.

import { useEffect, type RefObject } from "react";
import { CURTAIN } from "./theme";

const OUT: string = "cubic-bezier(0.16, 1, 0.3, 1)"; // text/elements arriving
const CURTAIN_EASE: string = "cubic-bezier(0.76, 0, 0.24, 1)"; // the big sheet

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type RunOpts = { at?: number; dur?: number; ease?: string };

/** Mount once at the hero. Plays the lift, once per visit (sessionStorage),
 *  skippable by any pointer, key or wheel input, off entirely under
 *  prefers-reduced-motion. */
export function useCurtainLift(
  rootRef: RefObject<HTMLElement | null>,
  opts: { once: string; wordmark: string },
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let seen = false;
    try {
      seen = !!sessionStorage.getItem(opts.once);
      sessionStorage.setItem(opts.once, "1");
    } catch {
      // sessionStorage can throw in locked-down contexts — just play every time.
    }

    const media = root.querySelector<HTMLElement>("[data-kp-media]");
    const copy = root.querySelector<HTMLElement>("[data-kp-copy]");
    const lines = Array.from(root.querySelectorAll<HTMLElement>("[data-kp-line]"));

    root.removeAttribute("data-kp-pending");

    if (reducedMotion() || seen) {
      // Nothing to skip — the hero was already visible, in its resting
      // state, the whole time.
      return;
    }

    const cleanupFns: Array<() => void> = [];
    const animations: Animation[] = [];
    let dead = false;
    let skipped = false;

    const run = (el: Element, frames: Keyframe[], o: RunOpts = {}) => {
      const a = el.animate(frames, {
        delay: o.at ?? 0,
        duration: o.dur ?? 700,
        easing: o.ease ?? OUT,
        fill: "both",
      });
      animations.push(a);
      return a.finished.catch(() => {});
    };
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const t = window.setTimeout(resolve, ms);
        cleanupFns.push(() => {
          clearTimeout(t);
          resolve();
        });
      });

    if (copy) copy.style.visibility = "hidden";
    cleanupFns.push(() => {
      if (copy) copy.style.visibility = "";
    });

    const clean = () => {
      if (dead) return;
      dead = true;
      animations.forEach((a) => a.cancel());
      cleanupFns.forEach((fn) => fn());
      sheet.remove();
      mark.remove();
    };

    // Any interaction ends it immediately — never make anyone wait.
    const skip = () => {
      skipped = true;
      clean();
    };
    (["pointerdown", "keydown", "wheel"] as const).forEach((type) => {
      window.addEventListener(type, skip, { passive: true });
      cleanupFns.push(() => window.removeEventListener(type, skip));
    });

    // The wordmark — lags the curtain, then stops exactly at its resting
    // place in the hero's own layout (no transform at rest).
    const mark = document.createElement("div");
    mark.setAttribute("data-curtain-mark", "");
    mark.textContent = opts.wordmark;
    root.appendChild(mark);

    // The curtain itself — one flat velvet sheet.
    const sheet = document.createElement("div");
    sheet.setAttribute("data-curtain-sheet", "");
    sheet.style.background = CURTAIN;
    root.appendChild(sheet);

    const toCentre = (el: HTMLElement) => {
      const a = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return {
        y: a.top + a.height / 2 - (b.top + b.height / 2),
      };
    };

    (async () => {
      const { y } = toCentre(mark);
      const mid = `translateY(${y}px)`;
      run(mark, [{ transform: mid, opacity: 0 }, { transform: mid, opacity: 1 }], { dur: 360 });
      await wait(90);
      if (skipped) return;

      run(sheet, [{ transform: "none" }, { transform: "translateY(-100%)" }], {
        at: 40,
        dur: 700,
        ease: CURTAIN_EASE,
      });
      // The wordmark leaves with the curtain, but slower, and stops at rest.
      run(mark, [{ transform: mid }, { transform: "none" }], { at: 60, dur: 760, ease: CURTAIN_EASE });
      if (media) {
        run(media, [{ transform: "translateY(10%) scale(1.06)" }, { transform: "none" }], {
          at: 40,
          dur: 780,
          ease: CURTAIN_EASE,
        });
      }
      if (copy) copy.style.visibility = "";
      const lineRuns = lines.map((el, i) =>
        run(el, [{ transform: "translateY(110%)" }, { transform: "none" }], {
          at: 420 + i * 110,
          dur: 760,
        }),
      );

      await Promise.all(lineRuns);
      if (!skipped) clean();
    })();

    return () => clean();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
