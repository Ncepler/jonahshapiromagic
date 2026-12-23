import { useEffect, useState } from "react";

// ── Shared design tokens ─────────────────────────────────────────────────
// Colour, type and a couple of layout helpers every section on the page
// draws from, so a redesign pass can't drift into competing styles from
// section to section. Three fields, alternating down the page: VELVET
// (the curtain — oxblood, parchment text), BONE (warm paper, dark ink —
// prices, questions, booking live here so they read at a glance) and BLACK
// (near-black, parchment text — the hero, the trick, the footer). Gold is
// the one accent colour and nowhere else.
//
// PickACard.tsx, CurtainLift.tsx, CardRevealOverlay.tsx and MagicianCursor.tsx
// each need a handful of these values but can't import app/page.tsx without a
// cycle (page.tsx imports them), so they import this file instead — the same
// problem transition-kit.ts already solved for the overlay effects.

// ── Black field — near-black, warm undertone. The hero, the trick screen,
// the footer. ─────────────────────────────────────────────────────────────
export const BG = "#0a0505";
export const BG_ELEVATED = "#140808"; // cards/panels one step up, on BG
export const TEXT = "#f0e6d2"; // warm parchment — body text on BG/CURTAIN
export const TEXT_MUTED = "#a99683"; // dimmed parchment — labels/meta on dark
export const BORDER = "#2a1515"; // whisper outline on dark fields

// ── Velvet field — the curtain itself, used as an actual section
// background (hero, the trick screen), not only a wash. ─────────────────────
export const CURTAIN = "#3d0a0a";
export const CURTAIN_DEEP = "#1f0505"; // curtain's own shadow / gradient stop

// ── Bone field — warm paper, dark ink. Prices, questions and booking live
// here, specifically because they're the content people need to actually
// read. ───────────────────────────────────────────────────────────────────
export const BONE = "#ece2cc";
export const BONE_ELEVATED = "#e0d3b4"; // cards/fields one step up, on BONE
export const INK = "#241a13"; // near-black warm brown — headings on BONE
export const INK_MUTED = "#5c4d3c"; // muted ink — labels/meta on BONE

// ── Accent — the only accent colour on the page. Ornaments, eyebrows, CTA
// borders, link-hover. Never a background, never body text. ────────────────
export const ACCENT = "#c9a961";
export const ACCENT_ON_BONE = "#8a6a2a"; // same gold, darkened so it still
// clears AA against BONE's light background instead of washing out

/**
 * Same question as motion's own `useReducedMotion()`, but hydration-safe: the
 * real media query can only be read on the client, so if a component uses it
 * to pick between two different markups, the server (which always assumes
 * "no preference") and the client's first paint (whatever the OS actually
 * says) disagree and React logs a hydration-mismatch error. Deferring the
 * true answer to after mount means the first client render still matches the
 * server, and the reduced-motion variant takes over one tick later.
 */
export function useReducedMotionSettled(prefersReduced: boolean | null): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && !!prefersReduced;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ── Type ─────────────────────────────────────────────────────────────────
export const HERO = "var(--font-hero)"; // Cinzel Decorative — the marquee name
export const DISPLAY = "var(--font-display)"; // Cinzel — headings
export const BODY = "var(--font-body)"; // EB Garamond — everything else

// A section-title scale shared by every section, so "a repeated small-label
// + heading + grid" isn't the only shape on the page by accident — each
// section still picks its own composition, but the type sizes agree.
export const EYEBROW = "text-[13px] font-semibold uppercase tracking-[0.2em]";
export const H2 = "text-[34px] uppercase leading-[1.05] md:text-[50px]";

export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const wrap = "mx-auto w-full max-w-[1160px] px-6 md:px-16";

/** Field a section sits on — drives its own background + ink colours so a
 *  component never has to repeat the velvet/bone/black triplet by hand. */
export type Field = "black" | "velvet" | "bone";

export function fieldStyle(field: Field): { background: string; color: string } {
  switch (field) {
    case "bone":
      return { background: BONE, color: INK };
    case "velvet":
      return { background: CURTAIN, color: TEXT };
    case "black":
    default:
      return { background: BG, color: TEXT_MUTED };
  }
}

export function fieldInk(field: Field) {
  return field === "bone"
    ? { heading: INK, body: INK, muted: INK_MUTED, accent: ACCENT_ON_BONE, border: "rgba(36,26,19,0.18)" }
    : { heading: TEXT, body: TEXT, muted: TEXT_MUTED, accent: ACCENT, border: BORDER };
}
