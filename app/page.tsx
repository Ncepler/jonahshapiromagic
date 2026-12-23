"use client";

// Jonah Shapiro — performing as Shap Shufflz — a New York City close-up
// magician & mentalist working across the tri-state area.
//
// REDESIGN PASS: velvet / bone / black fields alternate down the page so
// text is always dark-on-light or light-on-dark, never parchment on
// near-black (the thing that made the old version unreadable). Shared
// tokens live in ./theme.ts; the opening curtain is ./CurtainLift.tsx
// (adapted from the kopp-design skill, retimed under 2s, once per visit,
// any interaction skips it). Embers, the whole-page floating-card layer,
// the pricing fog, the spotlight sweep and the torn-paper transition are
// gone — see the brief for why. The custom cursor is scoped to the trick
// section only.
//
// Still true from before: no fabricated credits/celebrities/awards/"sold
// out," every contact detail comes from site-config.ts, and the booking
// form's behaviour (validation, submit, error/retry) is untouched.

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { useCanHover } from "@/lib/hooks";
import { site } from "@/site-config";
import { CardRevealOverlay, triggerCardReveal } from "./CardRevealOverlay";
import { useCurtainLift } from "./CurtainLift";
import { MagicianCursor } from "./MagicianCursor";
import { PickACard } from "./PickACard";
import {
  ACCENT,
  ACCENT_ON_BONE,
  BG,
  BODY,
  BONE,
  CURTAIN,
  CURTAIN_DEEP,
  DISPLAY,
  EASE,
  EYEBROW,
  H2,
  HERO,
  INK,
  TEXT,
  TEXT_MUTED,
  hexToRgba,
  fieldStyle,
  fieldInk,
  useReducedMotionSettled,
  wrap,
  type Field,
} from "./theme";

// ── Every "book" CTA behaves identically ────────────────────────────────────
// Three links on the page point at the booking form (the hero's "Book the
// show", the sticky bar's "Book", and the decks section's mention of
// booking). All three run the same card reveal: cards fill the screen from
// the middle of the viewport, the page jumps to the form behind them, and
// they only fall away once the page is already sitting on the form.
function bookRevealClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  triggerCardReveal({
    mode: "book",
    origin: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    onCovered: () => {
      document.getElementById("magician-book")?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });
    },
  });
}

const STAGE_NAME = "Shap Shufflz";
const NAME = "Jonah Shapiro";
const AREA = "Based in New York City — available across the tri-state area";

// ── Section shell — picks up the field's background/ink so every section
// agrees on velvet/bone/black without repeating the triplet by hand. ───────
function Section({
  children,
  className = "",
  id,
  field = "black",
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  field?: Field;
}) {
  return (
    <section
      id={id}
      className={`relative w-full py-[88px] md:py-[150px] ${className}`}
      style={fieldStyle(field)}
    >
      <div className={wrap}>{children}</div>
    </section>
  );
}

// ── Reveal from the dark: content rises up as it enters the viewport. ───────
function RiseFromDark({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotionSettled(useReducedMotion());
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children, field = "black" }: { children: ReactNode; field?: Field }) {
  const ink = fieldInk(field);
  return (
    <span className={EYEBROW} style={{ color: ink.accent }}>
      {children}
    </span>
  );
}

function Heading({ children, field = "black" }: { children: ReactNode; field?: Field }) {
  const ink = fieldInk(field);
  return (
    <h2 className={`mt-4 ${H2}`} style={{ color: ink.heading, fontFamily: DISPLAY }}>
      {children}
    </h2>
  );
}

// ── A seamless running line — measure-and-overfill so it never stutters at
// the loop seam. Used once, for the event-type line (was: a grid of "venue"
// bullets plus a separate close-up/mentalism marquee — now one line). ──────
function Marquee({ items, field }: { items: string[]; field: Field }) {
  const ink = fieldInk(field);
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLSpanElement>(null);
  const [rowW, setRowW] = useState(0);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const measure = () => {
      const w = rowRef.current?.offsetWidth ?? 0;
      const cw = containerRef.current?.offsetWidth ?? 0;
      if (w > 0) {
        setRowW(w);
        setCopies(Math.max(2, Math.ceil(cw / w) + 1));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    if (rowRef.current) ro.observe(rowRef.current);
    return () => ro.disconnect();
  }, []);

  const dur = rowW ? rowW / 45 : 30;
  const Row = ({ inner }: { inner?: React.Ref<HTMLSpanElement> }) => (
    <span ref={inner} className="inline-flex items-center">
      {items.map((p, i) => (
        <span key={`${p}-${i}`} className="inline-flex items-center">
          <span
            className="px-7 text-[22px] uppercase tracking-[0.04em] md:px-10 md:text-[30px]"
            style={{ color: ink.heading, fontFamily: DISPLAY }}
          >
            {p}
          </span>
          <span aria-hidden style={{ color: ink.accent }}>
            ◆
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <div
      ref={containerRef}
      role="marquee"
      aria-label={`What I do: ${items.join(", ")}`}
      className="relative w-full overflow-hidden whitespace-nowrap py-8"
      style={{ borderTop: `1px solid ${ink.border}`, borderBottom: `1px solid ${ink.border}` }}
    >
      <style>{`
        @keyframes ev-mq { to { transform: translateX(calc(-1 * var(--mq-w))); } }
        .ev-mq { display: inline-flex; animation: ev-mq var(--mq-dur) linear infinite; }
        @media (prefers-reduced-motion: reduce) { .ev-mq { animation: none; } }
      `}</style>
      <div className="ev-mq" style={{ "--mq-w": `${rowW}px`, "--mq-dur": `${dur}s` } as CSSProperties}>
        {Array.from({ length: copies }, (_, i) => (
          <Row key={i} inner={i === 0 ? rowRef : undefined} />
        ))}
      </div>
    </div>
  );
}

// ── Sticky top bar ──────────────────────────────────────────────────────────
function StickyBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("magician-hero");
    if (!hero) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 },
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <header
      role="banner"
      className="fixed inset-x-0 top-0 h-[60px]"
      style={{
        zIndex: 100,
        background: hexToRgba(BG, 0.88),
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: `1px solid ${hexToRgba(ACCENT, 0.25)}`,
        opacity: visible ? 1 : 0,
        transition: "opacity 200ms ease-out",
        pointerEvents: visible ? "auto" : "none",
      }}
      aria-hidden={!visible}
    >
      <div className={`${wrap} flex h-full items-center justify-between`}>
        <span
          className="flex items-baseline gap-2 text-[0.8rem] font-medium tracking-[0.12em] md:text-[0.9rem]"
          style={{ color: TEXT }}
        >
          {NAME}
          <span className="hidden text-[0.7rem] tracking-[0.1em] sm:inline" style={{ color: TEXT_MUTED }}>
            / {STAGE_NAME}
          </span>
        </span>
        <a
          href="#magician-book"
          tabIndex={visible ? undefined : -1}
          onClick={bookRevealClick}
          className="magician-curtain-btn inline-flex min-h-[44px] items-center text-[0.85rem] font-semibold uppercase tracking-[0.1em]"
          style={{ background: "transparent", color: TEXT, border: `1px solid ${ACCENT}`, padding: "10px 24px" }}
        >
          Book
        </a>
      </div>
    </header>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────
// A layered stack, not a wall of text: velvet at the back, the wordmark
// spanning the width behind the shoulders, the portrait, then a few cards
// in front — each layer moving at its own rate with scroll and a little
// with the mouse. The curtain lift (./CurtainLift.tsx) plays once, under
// 2s, and brings the wordmark down with it; everything else below is
// visible immediately, no scroll-triggered fade-in, so there's something to
// see the instant the curtain clears (and with JavaScript off, since the
// curtain never mounts at all).
function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionSettled(useReducedMotion());
  const canHover = useCanHover();
  const mx = useMotionValue(0);

  useCurtainLift(heroRef, { once: "jsm-curtain", wordmark: NAME.toUpperCase() });

  useEffect(() => {
    if (reduced || !canHover) return;
    const onMove = (e: PointerEvent) => mx.set((e.clientX / window.innerWidth - 0.5) * 2);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, canHover, mx]);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  // Far → near: the wordmark drifts least, the portrait a little more, the
  // cards the most — that difference IS the parallax.
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const cardsY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const wordmarkMx = useTransform(mx, (m) => m * 6);
  const portraitMx = useTransform(mx, (m) => m * 12);
  const cardsMx = useTransform(mx, (m) => m * 22);

  return (
    <section
      id="magician-hero"
      data-kp-pending
      className="relative flex w-full items-end overflow-hidden"
      style={{ minHeight: "100svh", background: BG }}
      ref={heroRef}
    >
      {/* back layer: velvet, pleated */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `repeating-linear-gradient(100deg, ${CURTAIN} 0px, ${CURTAIN} 46px, ${CURTAIN_DEEP} 46px, ${CURTAIN_DEEP} 92px), radial-gradient(120% 90% at 50% 0%, ${hexToRgba(CURTAIN, 0.0)} 30%, ${hexToRgba(BG, 0.55)} 100%)`,
        }}
      />
      {/* wordmark — the curtain lift's logo lands exactly here at rest */}
      <motion.div
        aria-hidden
        data-kp-media
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{ y: reduced ? 0 : wordmarkY, x: reduced ? 0 : wordmarkMx }}
      >
        <span
          className="whitespace-nowrap text-center uppercase"
          style={{
            fontFamily: HERO,
            color: TEXT,
            opacity: 0.9,
            fontSize: "clamp(2.2rem, 8.5vw, 5.5rem)",
            letterSpacing: "0.01em",
          }}
        >
          {NAME}
        </span>
      </motion.div>
      {/* portrait */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center"
        style={{ y: reduced ? 0 : portraitY, x: reduced ? 0 : portraitMx }}
      >
        <div
          className="relative h-[72svh] w-[min(62vw,520px)] md:h-[84svh]"
          style={{
            maskImage: "radial-gradient(ellipse 58% 70% at 50% 38%, black 55%, transparent 92%)",
            WebkitMaskImage: "radial-gradient(ellipse 58% 70% at 50% 38%, black 55%, transparent 92%)",
          }}
        >
          <Image
            src="/JonahPortrait.jpg"
            alt=""
            fill
            sizes="(min-width: 768px) 40vw, 62vw"
            className="object-cover object-top"
            priority
          />
        </div>
      </motion.div>
      {/* floating cards — a few, in front, at the fastest rate */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ y: reduced ? 0 : cardsY, x: reduced ? 0 : cardsMx }}
      >
        {[
          { top: "22%", left: "12%", rotate: -18, suit: "♠" },
          { top: "66%", left: "82%", rotate: 14, suit: "♦" },
          { top: "40%", left: "86%", rotate: -8, suit: "♥" },
          { top: "78%", left: "10%", rotate: 20, suit: "♣" },
        ].map((c, i) => (
          <div
            key={i}
            className="absolute hidden h-20 w-14 items-center justify-center rounded-[6px] sm:flex"
            style={{
              top: c.top,
              left: c.left,
              transform: `rotate(${c.rotate}deg)`,
              background: BONE,
              border: `1px solid ${hexToRgba(ACCENT, 0.5)}`,
              boxShadow: "0 18px 34px rgba(0,0,0,.5)",
            }}
          >
            <span style={{ color: c.suit === "♥" || c.suit === "♦" ? "#8a2420" : INK, fontSize: 24 }}>
              {c.suit}
            </span>
          </div>
        ))}
      </motion.div>
      {/* vignette so the foreground copy sits in the dark */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: `linear-gradient(to top, ${hexToRgba(BG, 0.85)} 0%, transparent 32%, ${hexToRgba(BG, 0.2)} 100%)` }}
      />

      <div
        data-kp-copy
        className={`${wrap} relative flex w-full flex-col items-center pb-20 pt-32 text-center`}
      >
        <p
          className="text-[0.8rem] uppercase tracking-[0.28em]"
          style={{ color: TEXT_MUTED }}
        >
          {STAGE_NAME}
        </p>
        <span className="kp-mask mx-auto mt-6 max-w-lg">
          <span
            data-kp-line
            className="kp-mask-in block text-[20px] leading-[1.4] md:text-[26px]"
            style={{ color: TEXT, fontFamily: BODY, fontStyle: "italic" }}
          >
            Close-up magic for parties, weddings and companies.
          </span>
        </span>
        <span className="kp-mask mt-1">
          <span
            data-kp-line
            className="kp-mask-in block text-[0.78rem] uppercase tracking-[0.18em]"
            style={{ color: TEXT_MUTED }}
          >
            New York City
          </span>
        </span>
        <span className="kp-mask mt-9">
          <a
            data-kp-line
            href="#magician-book"
            onClick={bookRevealClick}
            className="kp-mask-in magician-curtain-btn inline-block px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.14em] transition-transform duration-200 hover:scale-[1.03]"
            style={{ background: hexToRgba(BG, 0.4), color: TEXT, border: `1px solid ${ACCENT}` }}
          >
            Book the show
          </a>
        </span>
      </div>
    </section>
  );
}

// ── What I Do — was "Where I've Worked," which listed party types and
// called them venues. One running line of the actual event types, on bone
// so it's the first thing on the page you don't have to lean in to read. ───
const EVENT_TYPE_LINE = [
  "Private Parties",
  "Corporate & Holiday Parties",
  "Engagement Parties",
  "Birthdays & Milestones",
  "Weddings & Receptions",
];
function WhatIDo() {
  return (
    <section className="relative w-full" style={fieldStyle("bone")}>
      <div className={`${wrap} pt-[56px] text-center md:pt-[72px]`}>
        <RiseFromDark>
          <Eyebrow field="bone">— What I Do —</Eyebrow>
        </RiseFromDark>
      </div>
      <div className="pb-[56px] pt-10 md:pb-[72px]">
        <Marquee items={EVENT_TYPE_LINE} field="bone" />
      </div>
    </section>
  );
}

// ── The Experience — five real cards, fanned on a table, dealing and
// turning face-up as they scroll into view. Everything on them is readable
// without a click — the old version hid the type behind a hover/tap flip;
// this one just deals it. ──────────────────────────────────────────────────
const SHOWS = [
  { label: "Strolling close-up", desc: "Cards and coins, inches from your eyes, group to group.", suit: "♠" },
  { label: "Cocktail hours", desc: "The hour before dinner, turned into the part people remember.", suit: "♥" },
  { label: "Mentalism", desc: "Predictions and mind-reading that shouldn't be possible.", suit: "♦" },
  { label: "Corporate & holiday parties", desc: "A room full of strangers, talking about one thing after.", suit: "♣" },
  { label: "Private parties & weddings", desc: "The moment everyone still brings up months later.", suit: "♠" },
];

function DealtCard({
  show,
  index,
  reduced,
}: {
  show: (typeof SHOWS)[number];
  index: number;
  reduced: boolean;
}) {
  const tilt = [-10, -5, 0, 5, 10][index % 5];
  const isRed = show.suit === "♥" || show.suit === "♦";
  const cardStyle: CSSProperties = {
    background: BONE,
    border: `1px solid ${hexToRgba(ACCENT, 0.5)}`,
    boxShadow: "0 20px 46px rgba(0,0,0,.5)",
  };
  // `initial`/`whileInView` keep the same shape whether or not motion is
  // reduced — only the transition's duration changes — because `reduced`
  // can flip true one tick after mount (see useReducedMotionSettled) and a
  // motion.div only reads `initial` at mount time: branching the prop shape
  // itself left a card that mounted just before the flip stuck at its
  // pre-reveal, invisible state forever, since nothing told it to animate to
  // rest once `whileInView` changed shape under it.
  return (
    <motion.div
      className="relative h-[280px] w-[188px] shrink-0 overflow-hidden rounded-[10px] p-5 text-left md:h-[300px] md:w-[204px]"
      style={cardStyle}
      initial={{ opacity: 0, y: 70, rotate: 0, rotateY: 90 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt, rotateY: 0 }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : index * 0.12, ease: EASE }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold uppercase tracking-[0.16em]" style={{ color: ACCENT_ON_BONE }}>
          0{index + 1}
        </span>
        <span style={{ color: isRed ? "#8a2420" : INK, fontSize: 22, opacity: 0.85 }}>{show.suit}</span>
      </div>
      <h3 className="mt-4 text-[20px] leading-[1.15]" style={{ color: INK, fontFamily: DISPLAY }}>
        {show.label}
      </h3>
      <p className="mt-3 text-[14px] leading-[1.55]" style={{ color: hexToRgba(INK, 0.72) }}>
        {show.desc}
      </p>
    </motion.div>
  );
}

function TheExperience() {
  const reduced = useReducedMotionSettled(useReducedMotion());
  return (
    <Section id="magician-experience" field="black">
      <RiseFromDark className="relative text-center">
        <Eyebrow field="black">— The Experience —</Eyebrow>
        <Heading field="black">
          Five ways a party
          <br />
          <span style={{ color: TEXT_MUTED }}>turns into a show.</span>
        </Heading>
      </RiseFromDark>
      <div className="relative mt-16 flex flex-wrap justify-center gap-6 md:gap-7">
        {SHOWS.map((s, i) => (
          <DealtCard key={s.label} show={s} index={i} reduced={reduced} />
        ))}
      </div>
    </Section>
  );
}

// ── The trick — Pick a Card, isolated on its own velvet screen with one
// spotlight and nothing else. The custom cursor is scoped to exactly this
// section (was: the whole page). Trick logic (PickACard.tsx) is untouched. ─
function PickACardSection() {
  return (
    <section
      id="magician-trick"
      className="relative flex w-full items-center justify-center overflow-hidden py-[96px] md:py-[150px]"
      style={{ background: CURTAIN }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 60% 55% at 50% 38%, ${hexToRgba("#fff6dd", 0.14)} 0%, transparent 70%), linear-gradient(to bottom, ${hexToRgba(CURTAIN_DEEP, 0.7)}, ${CURTAIN} 30%, ${CURTAIN} 70%, ${hexToRgba(CURTAIN_DEEP, 0.7)})`,
        }}
      />
      <MagicianCursor>
        <div className={`${wrap} relative`}>
          <PickACard />
        </div>
      </MagicianCursor>
    </section>
  );
}

// ── Trick of the day + Instagram — one compact, black line each, side by
// side. Was a full dark section with its own card, hover glow and spotlight
// handoff; the card reveal / random-video pick stays, the spectacle doesn't. ─
const TIKTOK_VIDEO_URLS = [
  "https://www.tiktok.com/@shap_shufflz_magic/video/7645045371244154142",
  "https://www.tiktok.com/@shap_shufflz_magic/video/7644400672254790943",
  "https://www.tiktok.com/@shap_shufflz_magic/video/7660168781209079071",
  "https://www.tiktok.com/@shap_shufflz_magic/video/7654723486639770910",
  "https://www.tiktok.com/@shap_shufflz_magic/video/7665430856810499359",
];
function openRandomTrick(e: MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  const video = TIKTOK_VIDEO_URLS[Math.floor(Math.random() * TIKTOK_VIDEO_URLS.length)];
  const tab = window.open(video, "_blank");
  if (tab) tab.opener = null;
  else window.location.href = video;
}
function TrickAndInstagram() {
  return (
    <section className="relative w-full py-[48px] md:py-[64px]" style={fieldStyle("black")}>
      <div className={`${wrap} flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-center sm:gap-10`}>
        <a
          href={site.tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={openRandomTrick}
          aria-label={`Watch a random trick from ${STAGE_NAME} on TikTok — ${site.tiktokHandle}`}
          className="inline-flex items-center gap-2 text-[15px] underline-offset-4 hover:underline"
          style={{ color: TEXT }}
        >
          <span aria-hidden style={{ color: ACCENT }}>✦</span>
          Trick of the day — watch on {site.tiktokHandle}
        </a>
        <span aria-hidden className="hidden text-[13px] sm:inline" style={{ color: TEXT_MUTED }}>
          ◆
        </span>
        <a
          href={site.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-[15px] underline-offset-4 hover:underline"
          style={{ color: ACCENT }}
        >
          More magic on Instagram — {site.instagramHandle}
        </a>
      </div>
    </section>
  );
}

// ── What It Costs — straight numbers, in plain daylight. The fog is gone. ───
const PACKAGES = [
  {
    name: "Close-Up Set",
    price: "From $150",
    desc: "About 30 to 45 minutes. I walk the room with a deck of cards, doing tricks table to table.",
  },
  {
    name: "Full Close-Up",
    price: "From $300",
    desc: "A 60 to 90 minute window. Enough time to cover the whole room, group by group.",
  },
  {
    name: "Custom Booking",
    price: "Let's talk",
    desc: "Bigger events, longer sets, a corporate theme, or something built around your room.",
  },
];
function WhatItCosts() {
  return (
    <Section className="text-center" id="magician-pricing" field="bone">
      <style>{`
        .pkg-card { transition: border-color 200ms ease-out, transform 200ms ease-out; }
        .pkg-card:hover { border-color: ${ACCENT_ON_BONE} !important; transform: translateY(-3px); }
      `}</style>
      <RiseFromDark>
        <Eyebrow field="bone">— What It Costs —</Eyebrow>
        <Heading field="bone">Straight numbers. No mystery here.</Heading>
        <p className="mx-auto mt-5 max-w-xl text-[16px] leading-[1.6]" style={{ color: hexToRgba(INK, 0.78) }}>
          Bookings start at $150. Where it lands depends on how long you want me
          there, how big the room is, and how far the venue is from me. Tell me
          what you&apos;re planning and I&apos;ll send you a real number.
        </p>
      </RiseFromDark>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {PACKAGES.map((p, i) => (
          <RiseFromDark key={p.name} delay={Math.min(i * 0.08, 0.2)}>
            <div
              className="pkg-card flex h-full flex-col items-center p-9"
              style={{ background: "#fff", border: `1px solid ${hexToRgba(ACCENT_ON_BONE, 0.45)}`, borderRadius: 6 }}
            >
              <span aria-hidden style={{ color: ACCENT_ON_BONE, fontSize: 20 }}>✦</span>
              <h3 className="mt-4 text-[21px] leading-[1.2]" style={{ color: INK, fontFamily: DISPLAY }}>
                {p.name}
              </h3>
              <p className="mt-3 text-[1.7rem] tracking-[0.03em]" style={{ color: INK, fontFamily: DISPLAY }}>
                {p.price}
              </p>
              <p className="mt-4 text-[15px] leading-[1.6]" style={{ color: hexToRgba(INK, 0.72) }}>
                {p.desc}
              </p>
            </div>
          </RiseFromDark>
        ))}
      </div>
      <RiseFromDark delay={0.24}>
        <p className="mt-10 text-[14px]" style={{ color: hexToRgba(INK, 0.6) }}>
          Weddings, corporate events, and travel outside the tri-state area are quoted separately.
        </p>
      </RiseFromDark>
    </Section>
  );
}

// ── Custom decks — three mockups, one paragraph, the three steps. Shortened
// slightly; the "not an upsell" reasoning still holds (see the component
// below). ────────────────────────────────────────────────────────────────
type DeckMock = { label: string; tilt: number; render: ReactNode };
function DeckBack({ children, tilt }: { children: ReactNode; tilt: number }) {
  return (
    <div
      className="deck-mock relative shrink-0"
      style={{
        width: 150,
        aspectRatio: "5 / 7",
        borderRadius: 10,
        transform: `rotate(${tilt}deg)`,
        background: `linear-gradient(165deg, #140808, #0a0505)`,
        border: `1px solid ${hexToRgba(ACCENT, 0.35)}`,
        boxShadow: "0 18px 40px rgba(0,0,0,.55)",
      }}
    >
      <div
        className="absolute flex flex-col items-center justify-center text-center"
        style={{ inset: 9, borderRadius: 5, border: `1px solid ${hexToRgba(ACCENT, 0.28)}` }}
      >
        {children}
      </div>
    </div>
  );
}
const DECK_MOCKS: DeckMock[] = [
  {
    label: "A wedding monogram",
    tilt: -7,
    render: (
      <>
        <span className="text-[34px] leading-none" style={{ color: ACCENT, fontFamily: DISPLAY }}>
          A&nbsp;&amp;&nbsp;R
        </span>
        <span aria-hidden className="my-2 block" style={{ width: 46, height: 1, background: hexToRgba(ACCENT, 0.5) }} />
        <span className="text-[9px] uppercase tracking-[0.28em]" style={{ color: TEXT_MUTED }}>
          Their date
        </span>
      </>
    ),
  },
  {
    label: "A company logo",
    tilt: 3,
    render: (
      <>
        <span aria-hidden className="mb-3 block" style={{ width: 34, height: 34, border: `2px solid ${hexToRgba(ACCENT, 0.75)}`, transform: "rotate(45deg)" }} />
        <span className="text-[13px] uppercase leading-[1.3] tracking-[0.2em]" style={{ color: TEXT, fontFamily: DISPLAY }}>
          Your
          <br />
          logo
        </span>
      </>
    ),
  },
  {
    label: "A photo",
    tilt: 8,
    render: (
      <>
        <span
          aria-hidden
          className="mb-3 block w-full"
          style={{ height: "52%", borderRadius: 3, background: `linear-gradient(150deg, ${hexToRgba(ACCENT, 0.3)}, ${CURTAIN} 55%, ${BG} 100%)` }}
        />
        <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: TEXT_MUTED }}>
          Your photo
        </span>
      </>
    ),
  },
];
const DECK_STEPS: Array<{ step: string; title: string; body: string }> = [
  { step: "01", title: "You design it", body: "A logo, a monogram, a photo — whatever you want on the back." },
  { step: "02", title: "You order it", body: "Any custom playing-card printer will run them." },
  { step: "03", title: "You hand them to me", body: "Give me the decks when I get there and I'll work the room with them all night." },
];
function TheTakeaway() {
  return (
    <Section id="magician-decks" field="black">
      <style>{`
        @property --deck-lift { syntax: '<length>'; inherits: false; initial-value: 0px; }
        @keyframes deck-lift { 0%, 100% { --deck-lift: 0px; } 50% { --deck-lift: -5px; } }
        .deck-mock { animation: deck-lift 4.5s ease-in-out infinite; translate: 0 var(--deck-lift); }
        .deck-mock:nth-child(2) { animation-delay: -1.5s; }
        .deck-mock:nth-child(3) { animation-delay: -3s; }
        @media (prefers-reduced-motion: reduce) { .deck-mock { animation: none; translate: none; } }
      `}</style>
      <RiseFromDark className="text-center">
        <Eyebrow field="black">— Totally Optional —</Eyebrow>
        <Heading field="black">Custom decks, if you want them.</Heading>
        <p className="mx-auto mt-5 max-w-[600px] text-[15px] leading-[1.7]" style={{ color: TEXT_MUTED }}>
          Some hosts order a custom deck for their event — a logo, a photo,
          printed on real playing cards guests take home afterward.
        </p>
      </RiseFromDark>
      <RiseFromDark delay={0.1} className="mt-14">
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
          {DECK_MOCKS.map((deck) => (
            <div key={deck.label} className="flex flex-col items-center gap-3">
              <DeckBack tilt={deck.tilt}>{deck.render}</DeckBack>
              <span className="text-[12px]" style={{ color: TEXT_MUTED }}>{deck.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-[13px] leading-[1.6]" style={{ color: TEXT_MUTED }}>
          Mockups, to show the idea — these aren&apos;t real decks anyone ordered.
        </p>
      </RiseFromDark>
      <RiseFromDark delay={0.16} className="mt-16">
        <ol className="mx-auto grid max-w-[900px] gap-6 md:grid-cols-3">
          {DECK_STEPS.map((s) => (
            <li key={s.step} className="p-6" style={{ background: "#140808", border: `1px solid ${hexToRgba(ACCENT, 0.2)}`, borderRadius: 4 }}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: TEXT_MUTED }}>{s.step}</span>
              <p className="mt-2 text-[19px] leading-[1.2]" style={{ color: TEXT, fontFamily: DISPLAY }}>{s.title}</p>
              <p className="mt-2 text-[14px] leading-[1.6]" style={{ color: TEXT_MUTED }}>{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-10 max-w-[600px] text-center text-[15px] leading-[1.7]" style={{ color: TEXT }}>
          Nothing to arrange with me beforehand, nothing extra to pay me for it.
        </p>
      </RiseFromDark>
    </Section>
  );
}

// ── FAQ — the objections that actually block a booking. On bone: this is
// content people need to read, same as pricing and booking. ───────────────
const FAQS = [
  { q: "How much does it cost?", a: "Bookings start at $150. The final price comes down to how long you want me there, how big the room is, and how far the venue is from me. Tell me what you're planning and I'll send you a real number." },
  { q: "What does close-up magic actually look like at an event?", a: "I walk the room with a deck of cards and stop at each group, doing tricks right in your hands. Nobody's watching from across the room — it's happening two feet in front of you, in your own hands half the time. Everyone gets their own moment instead of one show everybody sits through." },
  { q: "How far in advance should I book?", a: "As soon as you know the date, honestly. I book first-come, and weekends fill up fast. That said, if your event's tomorrow, still ask. Sometimes it works out." },
  { q: "What areas do you cover?", a: "The tri-state area, so New York, New Jersey, and Connecticut. If you're farther out, just ask and I'll see what I can do." },
  { q: "Can you tailor it to our company or occasion?", a: "Yeah, definitely. Tell me what you want the show to land on, whether that's a brand, a person, or a moment, and I'll build toward it." },
  { q: "What do you need from the venue?", a: "A window of time, an audience, and a room with decent energy. 60 to 90 minutes for a full set, less for a short one. I bring everything else. Cards, props, all of it. Don't buy or set up anything for me." },
];
function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  const borderColor = hexToRgba(INK, 0.16);
  return (
    <Section id="magician-faq" field="bone">
      <RiseFromDark>
        <Eyebrow field="bone">— Questions People Ask —</Eyebrow>
        <Heading field="bone">Answered before you ask.</Heading>
      </RiseFromDark>
      <RiseFromDark delay={0.12} className="mx-auto mt-12 max-w-3xl">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} style={{ borderBottom: `1px solid ${borderColor}` }}>
              <button
                type="button"
                id={`faq-question-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${i}`}
                className="flex w-full items-center justify-between gap-6 py-5 text-left"
              >
                <span className="text-[17px] leading-[1.35] md:text-[19px]" style={{ color: INK, fontFamily: DISPLAY }}>
                  {item.q}
                </span>
                <span
                  aria-hidden
                  className="shrink-0 text-[18px]"
                  style={{ color: ACCENT_ON_BONE, transform: isOpen ? "rotate(135deg)" : "rotate(0deg)", transition: "transform 250ms ease-out" }}
                >
                  +
                </span>
              </button>
              <div
                id={`faq-answer-${i}`}
                role="region"
                aria-labelledby={`faq-question-${i}`}
                style={{ display: "grid", gridTemplateRows: isOpen ? "1fr" : "0fr", transition: "grid-template-rows 250ms ease-out" }}
              >
                <div aria-hidden={!isOpen} style={{ overflow: "hidden" }}>
                  <p className="pb-6 pr-8 text-[15px] leading-[1.75]" style={{ color: hexToRgba(INK, 0.72) }}>
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </RiseFromDark>
    </Section>
  );
}

// ── About — the portrait again, uncropped (its native ratio is already
// ~4:5, so "uncropped" is a fixed aspect box rather than a forced crop),
// with the existing text. ───────────────────────────────────────────────
function About() {
  return (
    <Section id="magician-about" field="black">
      <div className="grid items-center gap-12 md:grid-cols-[0.85fr_1fr] md:gap-16">
        <RiseFromDark>
          <div className="relative w-full overflow-hidden rounded-[6px]" style={{ aspectRatio: "1122 / 1402" }}>
            <Image
              src="/JonahPortrait.jpg"
              alt="Jonah Shapiro in a black suit and black shirt, lit from one side against a dark red stage curtain"
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              className="object-contain"
            />
          </div>
        </RiseFromDark>
        <RiseFromDark delay={0.1}>
          <Eyebrow field="black">— About —</Eyebrow>
          <h2 className="mt-4 text-[32px] uppercase leading-[1.08] md:text-[44px]" style={{ color: TEXT, fontFamily: DISPLAY }}>
            Not a trick.
            <br />
            <span style={{ color: TEXT_MUTED }}>A decision, made in front of you.</span>
          </h2>
          <p className="mt-6 max-w-md text-[16px] leading-[1.7]" style={{ color: TEXT }}>
            My name&apos;s Jonah Shapiro. On the booking, on TikTok, and in your
            group chat afterward, I&apos;m Shap Shufflz — same person, better
            name for what happens once the deck comes out.
          </p>
          <p className="mt-4 max-w-md text-[16px] leading-[1.7]" style={{ color: TEXT }}>
            I started with a deck of cards and an audience of one — me, in a
            mirror, for longer than I&apos;d like to admit. These days it&apos;s
            parties across the tri-state area, corporate rooms, and the
            occasional wedding, but the method never changes. Get close enough
            that you stop looking for the seam, then give you a moment you
            can&apos;t explain.
          </p>
          <p className="mt-4 max-w-md text-[16px] leading-[1.7]" style={{ color: TEXT }}>
            No smoke machines. No cartoon top hat. Just cards, a little
            psychology, and a lot of practice most people never see.
          </p>
        </RiseFromDark>
      </div>
    </Section>
  );
}

// ── Booking — on bone, big fields, nothing floating over it. ───────────────
const EVENT_TYPES = ["Corporate event", "Holiday party", "Private party", "Wedding", "Birthday / milestone", "Not sure yet"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type FieldErrors = { name?: string; email?: string };
function validateBooking(data: FormData): FieldErrors {
  const errors: FieldErrors = {};
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  if (!name) errors.name = "I need a name to put on the booking.";
  if (!email) errors.email = "I need an email to reply to.";
  else if (!EMAIL_RE.test(email)) errors.email = "That doesn't look like an email address.";
  return errors;
}
type BookingAttempt = {
  name: string;
  email: string;
  event_type: string;
  date: string;
  venue: string;
  headcount: string;
  notes: string;
};
function formatBookingDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
function bookingAttemptToEmailText(a: BookingAttempt): string {
  const name = a.name || "[your name]";
  const email = a.email || "[your email]";
  const eventType = (a.event_type || "event").toLowerCase();
  const when = a.date ? ` on ${formatBookingDate(a.date)}` : "";
  const where = a.venue ? ` at ${a.venue}` : "";
  const guests = a.headcount ? `, for around ${a.headcount} guests` : "";
  return [
    "Hi Jonah,",
    "",
    "I tried to book through the site but the form didn't seem to go through, so emailing directly instead.",
    "",
    `I'm looking to book a ${eventType}${when}${where}${guests}.${a.notes ? ` ${a.notes}` : ""}`,
    "",
    `You can reach me at ${email} — let me know if that date's still open!`,
    "",
    "Thanks,",
    name,
  ].join("\n");
}

function Booking() {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [lastAttempt, setLastAttempt] = useState<BookingAttempt | null>(null);
  const [copied, setCopied] = useState(false);
  const [wantsDecks, setWantsDecks] = useState(false);
  const reduced = useReducedMotionSettled(useReducedMotion());
  const sending = state === "sending";
  const field: CSSProperties = {
    background: "#fff",
    border: `1px solid ${hexToRgba(INK, 0.22)}`,
    color: INK,
    borderRadius: 5,
  };
  const label = "mb-1.5 block text-[14px] font-semibold";
  const clearError = (key: keyof FieldErrors) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  const errorNote = (key: keyof FieldErrors) =>
    errors[key] ? (
      <p id={`book-${key}-error`} className="mt-1.5 text-[14px] leading-[1.45]" style={{ color: hexToRgba(INK, 0.68) }}>
        {errors[key]}
      </p>
    ) : null;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validateBooking(data);
    setErrors(found);
    if (found.name || found.email) {
      const firstBad = form.elements.namedItem(found.name ? "name" : "email");
      if (firstBad instanceof HTMLElement) firstBad.focus();
      return;
    }
    const attempt: BookingAttempt = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      event_type: String(data.get("event_type") ?? ""),
      date: String(data.get("date") ?? ""),
      venue: String(data.get("venue") ?? ""),
      headcount: String(data.get("headcount") ?? ""),
      notes: String(data.get("notes") ?? ""),
    };
    setLastAttempt(attempt);
    setCopied(false);
    setState("sending");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...attempt, branded_decks: wantsDecks }),
      });
      if (!res.ok) {
        setState("err");
        return;
      }
      setState("ok");
    } catch {
      setState("err");
    }
  };

  const copyEmailInfo = async () => {
    if (!lastAttempt) return;
    try {
      await navigator.clipboard.writeText(bookingAttemptToEmailText(lastAttempt));
      setCopied(true);
    } catch {
      // Clipboard access can be denied — the button stays as-is.
    }
  };

  return (
    <Section id="magician-book" field="bone">
      <div className="relative grid gap-12 md:grid-cols-2 md:gap-16">
        <RiseFromDark>
          <Eyebrow field="bone">— Booking —</Eyebrow>
          <Heading field="bone">Book the show.</Heading>
          <p className="mt-6 max-w-md text-[17px] leading-[1.6]" style={{ color: hexToRgba(INK, 0.78) }}>
            Tell me the date and the room. I&apos;ll tell you what fits — a short
            set through cocktails, or 60 to 90 minutes across the whole room.
          </p>
          <div className="mt-8 space-y-3 text-[16px]">
            {[["Call or text", site.phone], ["Email", site.email], ["Based", AREA]].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <span className="w-20 shrink-0" style={{ color: hexToRgba(INK, 0.55) }}>{k}</span>
                <span style={{ color: INK }}>{v}</span>
              </div>
            ))}
          </div>
        </RiseFromDark>
        <RiseFromDark delay={0.1}>
          <div>
            {state === "ok" ? (
              <motion.div
                role="status"
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center"
              >
                <span aria-hidden style={{ color: ACCENT_ON_BONE, fontSize: 30 }}>✦</span>
                <p className="mt-5 max-w-xs text-[18px] leading-[1.6]" style={{ color: INK }}>
                  Got it. I&apos;ll be in touch within 24 hours.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="book-name" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Name *</label>
                    <input
                      id="book-name"
                      name="name"
                      autoComplete="name"
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "book-name-error" : undefined}
                      onChange={() => clearError("name")}
                      className="w-full px-4 py-4 text-[16px]"
                      style={field}
                      placeholder="Your name"
                    />
                    {errorNote("name")}
                  </div>
                  <div>
                    <label htmlFor="book-email" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Email *</label>
                    <input
                      id="book-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "book-email-error" : undefined}
                      onChange={() => clearError("email")}
                      className="w-full px-4 py-4 text-[16px]"
                      style={field}
                      placeholder="you@email.com"
                    />
                    {errorNote("email")}
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="book-event-type" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Event type</label>
                    <select id="book-event-type" name="event_type" className="w-full px-4 py-4 text-[16px]" style={field} defaultValue="">
                      <option value="" disabled>Select…</option>
                      {EVENT_TYPES.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="book-date" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Date</label>
                    <input id="book-date" name="date" type="date" className="w-full px-4 py-4 text-[16px]" style={field} />
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="book-venue" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Location / venue</label>
                    <input id="book-venue" name="venue" className="w-full px-4 py-4 text-[16px]" style={field} placeholder="Where's the show?" />
                  </div>
                  <div>
                    <label htmlFor="book-headcount" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Headcount</label>
                    <input id="book-headcount" name="headcount" type="number" min={1} className="w-full px-4 py-4 text-[16px]" style={field} placeholder="~60" />
                  </div>
                </div>
                <div>
                  <label htmlFor="book-notes" className={label} style={{ color: hexToRgba(INK, 0.7) }}>Anything else?</label>
                  <textarea id="book-notes" name="notes" rows={4} className="w-full px-4 py-4 text-[16px]" style={field} placeholder="Cocktail hour, sit-down dinner, how many guests — whatever you've got." />
                </div>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    name="branded_decks"
                    checked={wantsDecks}
                    onChange={(e) => setWantsDecks(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="flex h-[20px] w-[20px] shrink-0 items-center justify-center peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
                    style={{
                      background: wantsDecks ? ACCENT_ON_BONE : "#fff",
                      border: `1px solid ${wantsDecks ? ACCENT_ON_BONE : hexToRgba(INK, 0.3)}`,
                      borderRadius: 4,
                      color: "#fff",
                      fontSize: 13,
                      lineHeight: 1,
                      outlineColor: ACCENT_ON_BONE,
                      transition: "background-color 180ms ease-out, border-color 180ms ease-out",
                    }}
                  >
                    {wantsDecks ? "✓" : ""}
                  </span>
                  <span className="text-[16px]" style={{ color: INK }}>
                    I&apos;m interested in branded decks for this event
                  </span>
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={sending}
                    className="px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em]"
                    style={{ background: INK, color: BONE, border: `1px solid ${INK}`, borderRadius: 5, opacity: sending ? 0.65 : 1 }}
                  >
                    <span className="grid justify-items-center">
                      {["Send it", "Sending…"].map((text) => {
                        const active = sending === (text === "Sending…");
                        return (
                          <span key={text} aria-hidden={!active} className={`col-start-1 row-start-1 ${active ? "" : "invisible"}`}>
                            {text}
                          </span>
                        );
                      })}
                    </span>
                  </button>
                  {process.env.NODE_ENV !== "production" && (
                    <button type="button" onClick={() => setState("err")} className="text-[13px]" style={{ color: hexToRgba(INK, 0.5) }}>
                      (preview error state)
                    </button>
                  )}
                </div>
                {state === "err" && (
                  <motion.div
                    role="alert"
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <p className="text-[15px] leading-[1.6]" style={{ color: hexToRgba(INK, 0.7) }}>
                      Something went wrong. Try again, or just email me at{" "}
                      <a href={`mailto:${site.email}`} className="underline underline-offset-2" style={{ color: INK }}>
                        {site.email}
                      </a>
                      .
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={copyEmailInfo}
                        className="px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.06em]"
                        style={{ background: "#fff", color: INK, border: `1px solid ${hexToRgba(INK, 0.3)}`, borderRadius: 4 }}
                      >
                        {copied ? "Copied ✓" : "Copy information for email"}
                      </button>
                      <span className="text-[13px] leading-[1.5]" style={{ color: hexToRgba(INK, 0.6) }}>
                        Pastes a ready-to-send summary of what you entered.
                      </span>
                    </div>
                  </motion.div>
                )}
                <p className="text-center text-[15px] leading-[1.6]" style={{ color: hexToRgba(INK, 0.65) }}>
                  I read every message. You&apos;ll hear back within 24 hours — if your
                  date&apos;s open, I&apos;ll send a real quote; if not, I&apos;ll tell you straight.
                </p>
              </form>
            )}
          </div>
        </RiseFromDark>
      </div>
    </Section>
  );
}

// ── Footer ───────────────────────────────────────────────────────────────
function MagicianFooter() {
  return (
    <footer role="contentinfo" className="w-full" style={{ background: "#140808", borderTop: `1px solid ${hexToRgba(ACCENT, 0.2)}` }}>
      <style>{`.footer-studio:hover { color: ${TEXT} !important; }`}</style>
      <div className={`${wrap} py-14 text-center`}>
        <span className="text-[22px] uppercase tracking-[0.04em]" style={{ color: TEXT, fontFamily: DISPLAY }}>{NAME}</span>
        <p className="mt-1 text-[11px] uppercase tracking-[0.24em]" style={{ color: TEXT_MUTED }}>{STAGE_NAME}</p>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-[1.6]" style={{ color: TEXT_MUTED, fontFamily: BODY, fontStyle: "italic" }}>
          Close enough to see it. Still won&apos;t believe it.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 text-[14px]" style={{ color: TEXT_MUTED }}>
          <span className="inline-flex min-h-[44px] items-center">{site.phone}</span>
          <span className="inline-flex min-h-[44px] items-center">{site.email}</span>
          <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center" style={{ color: TEXT_MUTED }}>
            Instagram
          </a>
        </div>
        <p className="mt-6 text-[14px]" style={{ color: TEXT_MUTED }}>© 2026 {NAME}. All rights reserved.</p>
        <p className="mt-2 text-[14px]" style={{ color: TEXT_MUTED }}>
          Site by{" "}
          <a href={site.studioUrl} target="_blank" rel="noopener noreferrer" className="footer-studio underline underline-offset-2" style={{ color: TEXT_MUTED, transition: "color 200ms ease-out" }}>
            vilas.studio
          </a>
        </p>
      </div>
    </footer>
  );
}

export default function Page() {
  return <MagicianSite />;
}

function MagicianSite() {
  return (
    <div className="antialiased" style={{ background: BG, color: TEXT_MUTED, fontFamily: BODY, position: "relative" }}>
      <style>{`
        :is(a, button, input, select, textarea, summary, [tabindex]):focus-visible,
        input[type="date"]:focus-within {
          outline: 2px solid ${ACCENT};
          outline-offset: 2px;
        }
        .magician-curtain-btn:not(:disabled):hover {
          background-color: ${hexToRgba(ACCENT, 0.15)} !important;
          color: ${TEXT} !important;
        }
      `}</style>
      <StickyBar />
      <main className="relative">
        <Hero />
        <WhatIDo />
        <TheExperience />
        <PickACardSection />
        <TrickAndInstagram />
        <WhatItCosts />
        <TheTakeaway />
        <Faq />
        <About />
        <Booking />
      </main>
      <MagicianFooter />
      <CardRevealOverlay />
    </div>
  );
}
