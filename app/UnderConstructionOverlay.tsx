"use client";

// TEMPORARY — added while the site is paused for building.
//
// This is a pure addition: nothing else in the app was changed or removed.
// It renders on top of the real page (which is still mounted underneath,
// untouched) as a full-screen, non-scrollable cover so there is no way to
// see or reach the real site while this is up.
//
// Two ways past it, neither with anything visible to find:
//
//  - Keyboard: typing the word "magic" anywhere on the page (no textbox,
//    nothing to click). An invisible buffer watches keystrokes and clears
//    itself every 5 seconds, so "magic" has to be typed within one
//    5-second window to register.
//  - Touch: tapping the right side of the screen twice, the left side
//    twice, the right side twice, then the left side twice (8 taps,
//    R R L L R R L L). Same idea — an invisible buffer of which side
//    was tapped, clearing itself every 5 seconds.
//
// Either one takes the wall down, and once it's down it stays down on
// this browser (remembered in localStorage) until this file is removed
// for real.
//
// To go live again for everyone: delete this file and remove the two
// lines in app/layout.tsx that import and render it. That's the entire
// rollback.

import { useEffect, useRef, useState } from "react";

const BG = "#0a0505"; // same base background as the live site
const TEXT = "#f0e6d2"; // same warm parchment text color
const TEXT_MUTED = "#8a7a6a";
const ACCENT = "#c9a961"; // same muted antique gold accent

const MAGIC_WORD = "magic";
const KEY_BUFFER_CLEAR_MS = 5000;
const TAP_SEQUENCE = ["R", "R", "L", "L", "R", "R", "L", "L"] as const;
const TAP_BUFFER_CLEAR_MS = 5000;
const STORAGE_KEY = "wall-down";

export default function UnderConstructionOverlay() {
  const [down, setDown] = useState(false);

  const unlock = () => {
    setDown(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Nothing to persist to — the wall still goes down for now.
    }
  };

  // See if a previous visit already said the magic word.
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") setDown(true);
    } catch {
      // localStorage unavailable (private mode, etc.) — just stay up.
    }
  }, []);

  // Invisible, un-clickable "textbox": a buffer of recently typed
  // characters that nobody can see or focus, watching for "magic".
  useEffect(() => {
    if (down) return;

    let buffer = "";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return; // ignore Shift, Enter, arrows, etc.
      buffer = (buffer + e.key.toLowerCase()).slice(-MAGIC_WORD.length);
      if (buffer === MAGIC_WORD) unlock();
    };

    const clearBuffer = () => {
      buffer = "";
    };

    window.addEventListener("keydown", onKeyDown);
    const interval = setInterval(clearBuffer, KEY_BUFFER_CLEAR_MS);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearInterval(interval);
    };
  }, [down]);

  // Invisible tap buffer for mobile: which side of the screen ("L"/"R")
  // was last tapped, up to the length of TAP_SEQUENCE, clearing itself
  // every 5 seconds the same way the keyboard buffer does.
  const tapBufferRef = useRef<string[]>([]);
  useEffect(() => {
    if (down) return;
    const interval = setInterval(() => {
      tapBufferRef.current = [];
    }, TAP_BUFFER_CLEAR_MS);
    return () => clearInterval(interval);
  }, [down]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const side = touch.clientX < window.innerWidth / 2 ? "L" : "R";
    const next = [...tapBufferRef.current, side].slice(-TAP_SEQUENCE.length);
    tapBufferRef.current = next;
    if (
      next.length === TAP_SEQUENCE.length &&
      next.every((s, i) => s === TAP_SEQUENCE[i])
    ) {
      unlock();
    }
  };

  // Lock scrolling on the real page underneath while this overlay is up.
  useEffect(() => {
    if (down) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [down]);

  if (down) return null;

  return (
    <div
      role="alert"
      aria-live="polite"
      onTouchStart={handleTouchStart}
      style={{
        position: "fixed",
        inset: 0,
        height: "100dvh",
        width: "100vw",
        zIndex: 2147483647,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        background: BG,
        color: TEXT,
        textAlign: "center",
        padding: 24,
        overflow: "hidden",
      }}
    >
      <div style={{ width: 46, height: 1, background: ACCENT, opacity: 0.6 }} />
      <h1
        style={{
          fontFamily: "var(--font-display), Georgia, serif",
          fontSize: "clamp(28px, 6vw, 48px)",
          letterSpacing: "0.04em",
          margin: 0,
          color: TEXT,
        }}
      >
        Under Construction
      </h1>
      <p
        style={{
          fontFamily: "var(--font-body), Georgia, serif",
          fontSize: 16,
          color: TEXT_MUTED,
          maxWidth: 420,
          margin: 0,
        }}
      >
        Back shortly.
      </p>
      <div style={{ width: 46, height: 1, background: ACCENT, opacity: 0.6 }} />
    </div>
  );
}
