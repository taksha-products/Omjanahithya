'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, BookOpen, Check, GraduationCap, Monitor, PencilLine, School, Shapes, type LucideIcon } from 'lucide-react';
import { PROGRAMS as PROGRAMS_DATA, RESULTS_PERCENT } from '@/lib/constants';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

// Colour per school phase: `accent` for frames, checks and the card icon, `soft` for pill and
// check backgrounds, `ink` for small text on `soft` (the accent itself is too light to read there).
// `ink` on `soft` contrast: pre-primary 5.9:1, primary 7.0:1, secondary 16:1 (all pass 4.5:1).
const PHASES = {
  'pre-primary': { accent: '#DC2626', soft: '#FEF2F2', ink: '#B91C1C' },
  primary: { accent: '#F97316', soft: '#FFF7ED', ink: '#9A3412' },
  secondary: { accent: '#0F1B35', soft: '#EEF2FF', ink: '#0F1B35' },
} as const;
type PhaseName = keyof typeof PHASES;

// Tiny tiling noise texture (SVG turbulence), used at 3% to dither the background gradients
const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>'
)}")`;

const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const PROGRAM_META: Record<
  string,
  {
    label: string;
    title: string;
    age: string;
    points: string[];
    href: string;
    phase: PhaseName;
    /** Floating card on the photo: two short lines and an icon */
    fact: { title: string; detail: string; icon: LucideIcon };
  }
> = {
  nursery: {
    label: 'Nursery',
    title: 'Early Years',
    age: 'Ages 3–4',
    points: ['Structured play & storytelling', 'Phonics and early numeracy', 'Social skill development'],
    href: '/academics#pre-primary',
    phase: 'pre-primary',
    fact: { title: 'Play-based', detail: 'Learning through activity', icon: Shapes },
  },
  lkg: {
    label: 'LKG',
    title: 'Foundation Stage',
    age: 'Ages 4–5',
    points: ['Alphabet & number recognition', 'Rhymes, art & craft', 'Building classroom confidence'],
    href: '/academics#pre-primary',
    phase: 'pre-primary',
    fact: { title: 'Story time', detail: 'Daily rhymes & reading', icon: BookOpen },
  },
  ukg: {
    label: 'UKG',
    title: 'Preparatory Stage',
    age: 'Ages 5–6',
    points: ['Reading & writing readiness', 'Basic maths concepts', 'School routine & discipline'],
    href: '/academics#pre-primary',
    phase: 'pre-primary',
    fact: { title: 'Class 1 ready', detail: 'Reading & writing', icon: PencilLine },
  },
  primary: {
    label: 'Class 1–5',
    title: 'Primary Years',
    age: 'Ages 6–11',
    points: ['Karnataka State Board syllabus', 'English medium instruction', 'Co-curricular & sports'],
    href: '/academics#primary',
    phase: 'primary',
    fact: { title: 'State Board', detail: 'English medium', icon: School },
  },
  'upper-primary': {
    label: 'Class 6–8',
    title: 'Middle School',
    age: 'Ages 11–14',
    points: ['Science & Maths depth', 'Computer lab sessions', 'Leadership & cultural programs'],
    href: '/academics#upper-primary',
    phase: 'secondary',
    fact: { title: 'Computer lab', detail: 'Hands-on learning', icon: Monitor },
  },
  secondary: {
    label: 'Class 9–10',
    title: 'SSLC Preparation',
    age: 'Ages 14–16',
    points: [`${RESULTS_PERCENT}% board pass rate`, 'Regular mock exams & tests', 'Personal mentoring & guidance'],
    href: '/academics#secondary',
    phase: 'secondary',
    fact: { title: 'SSLC', detail: 'Mock exams & mentoring', icon: GraduationCap },
  },
};

// One photo per stage, in timeline order. None of these may repeat a gallery photo
// (lib/galleryPhotos.ts).
const PROGRAM_PHOTOS: Record<string, { image: string; alt: string }> = {
  // School photos: web-sized copies (1200×800 WebP) of the originals in /public/images
  nursery: {
    image: '/images/programs/nursery.webp',
    alt: 'Nursery children in red uniforms playing with stacking blocks and shape toys',
  },
  lkg: {
    image: '/images/programs/lkg.webp',
    alt: 'LKG children sitting together while their teacher reads them a picture book',
  },
  ukg: {
    image: '/images/programs/ukg.webp',
    alt: 'UKG children practising writing on slates with alphabet blocks on the desk',
  },
  primary: {
    image: '/images/programs/class-1-5.webp',
    alt: 'Primary students raising their hands to answer in class, teacher at the blackboard',
  },
  'upper-primary': {
    image: '/images/programs/class-6-8.webp',
    alt: 'Middle school students working together on a computer in the computer lab',
  },
  secondary: {
    image: '/images/programs/class-9-10.webp',
    alt: 'Class 10 students studying together from their textbooks at a classroom desk',
  },
};

const PROGRAMS = PROGRAMS_DATA.map((program) => {
  const meta = PROGRAM_META[program.id];
  return {
    id: program.id,
    label: meta.label,
    title: meta.title,
    age: meta.age,
    desc: program.description,
    points: meta.points,
    href: meta.href,
    phase: meta.phase,
    fact: meta.fact,
    photo: PROGRAM_PHOTOS[program.id].image,
    photoAlt: PROGRAM_PHOTOS[program.id].alt,
  };
});

const EASE = [0.22, 1, 0.36, 1] as const;
// Photo reveal: an even ease-in-out, so the wipe starts and finishes softly instead of snapping open
const REVEAL_EASE = [0.65, 0, 0.35, 1] as const;
const REVEAL_S = 0.7;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE, delay: d },
  }),
};

/** Uniform description color — overrides any inherited link/accent styling */
const DESC = 'text-slate-600 [&_*]:!text-slate-600 [&_a]:no-underline [&_a]:pointer-events-none';


type Program = (typeof PROGRAMS)[number];

const PHASE_LABEL: Record<PhaseName, string> = {
  'pre-primary': 'Pre-primary',
  primary: 'Primary',
  secondary: 'Secondary',
};

function Stage({
  prog,
  index,
  lit,
  shown,
  reduceMotion,
  isDesktop,
  phaseStart,
}: {
  prog: Program;
  index: number;
  lit: boolean;
  shown: boolean;
  reduceMotion: boolean;
  isDesktop: boolean;
  /** First stage of its phase: shows the phase label above it */
  phaseStart: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // Parallax runs while the stage crosses the screen
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const [hover, setHover] = useState(false);

  const animate = !reduceMotion;
  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, '0');
  const phase = PHASES[prog.phase];
  const Icon = prog.fact.icon;
  // The frame sits toward the photo's outer edge: left for a photo in the left column, right
  // otherwise (phones included: the timeline is on the left there). The card sits on the inner
  // corner, toward the timeline: right for a photo in the left column, left otherwise.
  const outward = isDesktop && !flip ? -1 : 1;
  const cardOnRight = isDesktop && !flip;
  const frameOffset = hover ? 20 : 16;

  return (
    <li ref={ref} className="relative pb-20 last:pb-0 md:pb-[6.5rem]">
      {phaseStart && (
        // Phase label on the line: centred from md up, on the left line on phones. The section
        // background covers the line behind it. Between stages it is pulled up into the gap.
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 0.6, ease: EASE }}
          data-phase-label={index === 0 ? 'first' : undefined}
          className={`relative z-[2] flex md:justify-center ${
            index === 0 ? 'mb-10 md:mb-14' : '-mt-10 mb-10 md:-mt-[3.25rem] md:mb-[3.25rem]'
          }`}
        >
          <span
            className="rounded-full border bg-[#F8F9FB] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em]"
            style={{ borderColor: alpha(phase.accent, 0.3), color: phase.ink }}
          >
            {PHASE_LABEL[prog.phase]}
          </span>
        </motion.div>
      )}
      <div className="grid grid-cols-1 gap-12 pl-12 md:grid-cols-2 md:items-center md:gap-24 md:pl-0">
        {/* Photo: offset frame, clip reveal, parallax, floating card */}
        <div
          className={`relative z-[1] ${flip ? 'md:order-2' : ''}`}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && isDesktop && animate) setHover(true);
          }}
          onPointerLeave={() => setHover(false)}
        >
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ opacity: shown ? 1 : 0, x: outward * frameOffset, y: frameOffset }}
            transition={{
              opacity: { duration: animate ? 0.6 : 0, ease: 'easeOut' },
              x: { duration: animate ? 0.6 : 0, ease: 'easeOut' },
              y: { duration: animate ? 0.6 : 0, ease: 'easeOut' },
            }}
            style={{ borderColor: alpha(phase.accent, 0.35) }}
            className="absolute inset-0 rounded-2xl border-2"
          />

          <motion.div
            initial={false}
            // Reduced motion jumps straight to the open state (the setting is only known after
            // hydration, so it must actively undo the hidden starting state)
            animate={{
              clipPath:
                shown || !animate ? 'inset(0% 0% 0% 0% round 16px)' : 'inset(0% 0% 100% 0% round 16px)',
              opacity: shown || !animate ? 1 : 0,
            }}
            transition={{
              clipPath: { duration: animate ? REVEAL_S : 0, ease: REVEAL_EASE },
              // A light fade under the wipe softens its leading edge
              opacity: { duration: animate ? 0.45 : 0, ease: 'easeOut' },
            }}
            className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-slate-200 shadow-xl shadow-primary/10"
          >
            {/* 110% tall so the parallax never shows an edge */}
            <motion.div
              initial={false}
              animate={{ scale: shown || !animate ? 1 : 1.08 }}
              transition={{ duration: animate ? 1.0 : 0, ease: EASE }}
              style={animate ? { y: imageY } : undefined}
              className="absolute inset-x-0 -top-[5%] h-[110%]"
            >
              <motion.div
                initial={false}
                animate={{ scale: hover ? 1.04 : 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="absolute inset-0"
              >
                <Image
                  src={prog.photo}
                  alt={prog.photoAlt}
                  fill
                  // Eager: the six photos are small (~80 KB each) and lazy loading made them
                  // start downloading only once scrolled near, so they appeared late
                  loading="eager"
                  sizes="(min-width: 768px) 45vw, 85vw"
                  className="object-cover object-center"
                />
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={false}
            animate={
              animate
                ? { opacity: shown ? 1 : 0, x: shown ? 0 : cardOnRight ? 12 : -12 }
                : { opacity: 1, x: 0 }
            }
            transition={{ duration: animate ? 0.6 : 0, ease: EASE, delay: shown && animate ? 0.3 : 0 }}
            className={`absolute -bottom-7 z-10 flex items-center gap-2.5 rounded-2xl bg-white/85 px-3 py-2 shadow-lg shadow-primary/10 backdrop-blur-md md:-bottom-5 md:gap-3 md:px-4 md:py-3 ${
              cardOnRight ? '-right-4' : 'left-3 md:-left-4'
            }`}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white md:h-9 md:w-9"
              style={{ backgroundColor: phase.accent }}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-primary">{prog.fact.title}</span>
              <span className="block text-xs text-slate-500">{prog.fact.detail}</span>
            </span>
          </motion.div>
        </div>

        {/* Text */}
        <motion.div
          initial={false}
          animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE }}
          className={`relative ${flip ? 'md:order-1' : ''}`}
        >
          <div className="relative">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span
                className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest"
                style={{ backgroundColor: phase.soft, color: phase.ink }}
              >
                {prog.label}
              </span>
              <span className="text-sm font-medium text-slate-500">{prog.age}</span>
            </div>
            {/* The step number sits on the timeline, level with the heading: 28px left of
                the text on phones (line at the left edge), and in the middle of the 96px
                gap between the columns from md up */}
            <div className="relative">
              {/* Outer span positions the badge (its translate stays put); the inner one
                  changes state and pulses */}
              <span
                data-step-badge
                aria-hidden="true"
                className={`absolute left-[-28px] top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 ${
                  flip ? 'md:left-auto md:right-[-48px] md:translate-x-1/2' : 'md:left-[-48px]'
                }`}
              >
                <motion.span
                  initial={false}
                  animate={lit && !reduceMotion ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border font-heading text-sm font-bold tabular-nums transition-[background-color,border-color,color,box-shadow] duration-300 ${
                    lit
                      ? 'border-accent bg-accent text-white shadow-[0_0_20px_rgba(249,115,22,0.45)]'
                      : 'border-slate-300 bg-white text-slate-400'
                  }`}
                >
                  {number}
                </motion.span>
              </span>
              <h3 className="font-heading text-3xl font-black leading-tight tracking-tight text-primary lg:text-[2.5rem]">
                <span className="sr-only">Stage {index + 1}: </span>
                {prog.title}
              </h3>
            </div>
            <p className={`mt-4 max-w-md text-lg leading-relaxed ${DESC}`}>{prog.desc}</p>
            <ul className="mt-6 space-y-3">
              {prog.points.map((pt) => (
                <li key={pt} className="flex items-center gap-3 text-base text-slate-700">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: phase.soft, color: phase.accent }}
                  >
                    <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
            <Link
              href={prog.href}
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            >
              <span className="relative">
                Learn more about {prog.label}
                {/* Underline grows from the left on hover */}
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: phase.accent }}
                  className="absolute -bottom-1 left-0 h-0.5 w-full origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                />
              </span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </motion.div>
      </div>
    </li>
  );
}

export default function ProgramsSection() {
  const reduceMotion = useHydratedReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // Track geometry in px from the top of the wrapper: from badge 01's centre to badge 06's centre
  const [track, setTrack] = useState({ top: 0, height: 0 });
  // Bottom of the PRE-PRIMARY label, for the short connector down to badge 01
  const [labelBottom, setLabelBottom] = useState<number | null>(null);
  // Each badge's position along the track, 0 (badge 01) to 1 (badge 06)
  const [badgeAt, setBadgeAt] = useState<number[]>([]);
  // Each badge's centre as a fraction of the wrapper height (for revealing stages early)
  const [stageAt, setStageAt] = useState<number[]>([]);
  // How far ahead of its badge a stage starts to show (35% of the screen, as a fraction)
  const [lead, setLead] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const [revealed, setRevealed] = useState(-1);

  // Fill: 0 when badge 01's centre is at the middle of the screen, 1 when badge 06's centre is
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start center', 'end center'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const tipY = useTransform(scaleY, (v) => v * track.height);
  // Stage reveal runs off the whole list
  const { scrollYProgress: listProgress } = useScroll({ target: wrapRef, offset: ['start center', 'end center'] });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      // Layout positions (offsetTop), so the stages' entrance transforms don't skew them. The
      // badge is centred on its anchor with translate(-50%), so its offsetTop is its centre.
      const centres = Array.from(wrap.querySelectorAll<HTMLElement>('[data-step-badge]')).map((badge) => {
        let y = 0;
        let el: HTMLElement | null = badge;
        while (el && el !== wrap) {
          y += el.offsetTop;
          el = el.offsetParent as HTMLElement | null;
        }
        return y;
      });
      const label = wrap.querySelector<HTMLElement>('[data-phase-label="first"]');
      if (label) {
        let y = label.offsetHeight;
        let el: HTMLElement | null = label;
        while (el && el !== wrap) {
          y += el.offsetTop;
          el = el.offsetParent as HTMLElement | null;
        }
        setLabelBottom(y);
      }
      if (centres.length < 2) return;
      const top = centres[0];
      const height = centres[centres.length - 1] - top;
      setTrack({ top, height });
      setBadgeAt(centres.map((c) => (c - top) / height));
      setStageAt(centres.map((c) => c / wrap.offsetHeight));
      // Reveal a stage while it is still well down the screen, so it is open before it is read
      setLead((window.innerHeight * 0.6) / wrap.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // A badge is active while the fill tip is at or past it (badge 01: once the fill has started),
  // so badges switch on going down and off again going back up
  useMotionValueEvent(scaleY, 'change', (v) => {
    const n = badgeAt.filter((at, i) => (i === 0 ? v > 0 : v >= at - 0.0005)).length;
    setActiveCount((c) => (c === n ? c : n));
  });

  // A stage shows while its badge is still in the lower part of the screen (so the next stage is
  // never a blank gap), and stays shown
  useMotionValueEvent(listProgress, 'change', (p) => {
    let shown = -1;
    stageAt.forEach((at, i) => {
      if (p >= at - lead) shown = i;
    });
    setRevealed((r) => Math.max(r, shown));
  });

  return (
    <section
      id="programs"
      className="relative z-10 rounded-t-3xl bg-[#F8F9FB] pb-20 pt-16 shadow-[0_-20px_60px_rgba(15,27,53,0.25)] md:rounded-t-[3rem] lg:pb-28 lg:pt-24"
      aria-label="Academic programs at Om Janahithaya English Medium School Bantwal"
    >
      {/* Static background: two soft glows and a faint dot grid fading out to the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-3xl md:rounded-t-[3rem]"
      >
        {/* Large, soft orange glow: a many-stop gradient (no blur filter) so the falloff is smooth */}
        <div className="absolute -left-[380px] -top-[340px] h-[900px] w-[900px] rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.075)_0%,rgba(249,115,22,0.06)_18%,rgba(249,115,22,0.04)_36%,rgba(249,115,22,0.02)_54%,rgba(249,115,22,0.007)_70%,transparent_82%)]" />
        <div className="absolute -bottom-40 -right-56 h-[700px] w-[700px] rounded-full bg-[#1A3060] opacity-[0.06] blur-[140px]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:radial-gradient(#0F1B35_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000_30%,transparent_80%)]" />
        {/* Faint noise over everything to dither the gradients (no visible rings) */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: NOISE, backgroundSize: '160px 160px' }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 lg:px-8">
        <div className="mb-10 text-center lg:mb-12">
          <motion.span
            variants={fadeUp}
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-4 inline-block rounded-full border border-accent/30 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent-deep"
          >
            Our Programs
          </motion.span>
          <motion.h2
            variants={fadeUp}
            custom={0.08}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-3 font-heading text-4xl font-black leading-tight tracking-tight text-primary lg:text-5xl"
          >
            From Nursery to Class 10 —{' '}
            <span className="block text-accent">We&apos;ve Got You Covered</span>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={0.14}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto max-w-xl text-base text-slate-500"
          >
            Comprehensive Karnataka State Board programs for every stage of learning,
            delivered in English medium from Arala, Bantwal.
          </motion.p>
        </div>

        <div ref={wrapRef} className="relative">
          {/* Track from badge 01 to badge 06, with its scroll-driven fill; on the left on phones,
              centred from md up */}
          {/* Connector from the PRE-PRIMARY label down to badge 01: same width and colour as the
              track, fading in from transparent. Separate from the track, so it does not change
              the fill's measurements. */}
          {labelBottom !== null && track.top > labelBottom && (
            <div
              aria-hidden="true"
              style={{ top: labelBottom, height: track.top - labelBottom }}
              className="absolute left-5 w-px bg-gradient-to-b from-transparent to-slate-300 md:left-1/2"
            />
          )}
          <div
            ref={trackRef}
            aria-hidden="true"
            style={{ top: track.top, height: track.height }}
            className="absolute left-5 w-px bg-slate-300 md:left-1/2"
          >
            <motion.div
              style={{ scaleY: reduceMotion ? 1 : scaleY }}
              className="absolute inset-0 origin-top bg-accent"
            />
            {!reduceMotion && (
              // Glowing tip that rides the end of the fill
              <motion.div style={{ y: tipY }} className="absolute left-0 top-0">
                <div className="h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_4px_rgba(249,115,22,0.18),0_0_14px_rgba(249,115,22,0.7)]" />
              </motion.div>
            )}
          </div>

          <ol>
            {PROGRAMS.map((prog, i) => (
              <Stage
                key={prog.id}
                prog={prog}
                index={i}
                lit={reduceMotion || i < activeCount}
                shown={reduceMotion || revealed >= i}
                reduceMotion={reduceMotion}
                isDesktop={isDesktop}
                phaseStart={i === 0 || PROGRAMS[i - 1].phase !== prog.phase}
              />
            ))}
          </ol>
        </div>

        <motion.div
          variants={fadeUp}
          custom={0}
          initial={reduceMotion ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          className="relative mt-24 overflow-hidden rounded-3xl bg-[#0F1B35] px-8 py-10 lg:px-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgba(249,115,22,0.6),transparent_30%)]"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-heading text-2xl font-black tracking-tight text-white lg:text-3xl">
                A Strong Foundation. <span className="text-accent">A Bright Future.</span>
              </p>
              <p className="mt-2 max-w-xl text-base text-white/70">
                Empowering students at every stage with knowledge, values, and confidence for life.
              </p>
            </div>
            <Link
              href="/admissions"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-bold text-white shadow-lg shadow-accent/25 transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-xl hover:shadow-accent/30 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Explore Admissions
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
