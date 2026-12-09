'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';
import { ArrowRight } from 'lucide-react';
import { SCHOOL } from '@/lib/constants';

type Word = { text: string; style?: 'serif' | 'underline'; suffix?: string; breakAfter?: boolean };

// `suffix` sits outside the underline so it ends at the last letter; `breakAfter` ends a line
const HEADLINE: Word[] = [
  { text: 'A' },
  { text: 'legacy' },
  { text: 'of', breakAfter: true },
  { text: 'excellence', style: 'serif' },
  { text: 'in', breakAfter: true },
  { text: 'Bantwal', style: 'underline', suffix: '.' },
];

// Heading, text and photo lift in one after another as the section slides up
const enter = {
  hidden: { opacity: 0, y: 40 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: d },
  }),
};
const enterViewport = { once: true, amount: 0.3 };
// Reduced motion: same end state, no movement
const enterInstant = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

function PaintedWord({
  word,
  progress,
  range,
  reduceMotion,
}: {
  word: Word;
  progress: MotionValue<number>;
  range: [number, number];
  reduceMotion: boolean;
}) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  const underline = useTransform(progress, [range[0], 1], [0, 1]);

  return (
    <motion.span
      style={{ opacity: reduceMotion ? 1 : opacity }}
      className={`relative inline-block ${
        word.style === 'serif'
          ? 'text-accent'
          : ''
      }`}
    >
      <span className="relative">
        {word.text}
        {word.style === 'underline' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            // Sized in em so it grows with the heading; spans exactly the word (B to l)
            className="absolute inset-x-0 bottom-[-0.02em] h-[0.2em] w-full overflow-visible text-accent"
          >
            <motion.path
              d="M2 9 C 45 3, 110 2, 198 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: reduceMotion ? 1 : underline }}
            />
          </svg>
        )}
      </span>
      {/* Pulled in slightly: kerning can't close the gap across the span boundary */}
      {word.suffix && <span className="-ml-[0.06em]">{word.suffix}</span>}
    </motion.span>
  );
}

function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function AboutSection() {
  const reduceMotion = useHydratedReducedMotion();

  const headlineRef = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress: headlineProgress } = useScroll({
    target: headlineRef,
    offset: ['start 0.9', 'start 0.35'],
  });

  const contentRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: revealProgress } = useScroll({
    target: photoRef,
    offset: ['start end', 'center center'],
  });

  // Gap between the full-width photo row and the text content edges (label left / paragraph
  // right). The photo starts clipped to exactly these edges and opens out to full bleed.
  const [edges, setEdges] = useState({ left: 0, right: 0 });
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const content = contentRef.current;
    const photo = photoRef.current;
    if (!content || !photo) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const measure = () => {
      const c = content.getBoundingClientRect();
      const cs = getComputedStyle(content);
      const p = photo.getBoundingClientRect();
      setEdges({
        left: Math.max(c.left + parseFloat(cs.paddingLeft) - p.left, 0),
        right: Math.max(p.right - (c.right - parseFloat(cs.paddingRight)), 0),
      });
      setIsDesktop(mq.matches);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(content);
    ro.observe(photo);
    mq.addEventListener('change', measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', measure);
    };
  }, []);

  // Phones and reduced motion get a static photo
  const animate = isDesktop && !reduceMotion;
  const START_RADIUS = 28;
  // clip-path + transform/opacity only: repaints and compositing, never layout
  const clipPath = useTransform(revealProgress, (p) => {
    const k = 1 - p;
    return `inset(0px ${edges.right * k}px 0px ${edges.left * k}px round ${START_RADIUS * k}px)`;
  });
  const imageScale = useTransform(revealProgress, [0, 1], [1.15, 1]);
  const badgeOpacity = useTransform(revealProgress, [0, 0.4], [1, 0]);
  const badgeScale = useTransform(revealProgress, [0, 0.4], [1, 0.8]);
  const staticClip = reduceMotion
    ? 'none'
    : `inset(0px ${edges.right}px 0px ${edges.left}px round ${START_RADIUS}px)`;

  return (
    <section
      id="about"
      className="relative z-10 overflow-hidden rounded-t-3xl bg-white pb-10 pt-10 shadow-[0_-20px_60px_rgba(15,27,53,0.25)] md:rounded-t-[3rem] md:pb-0 lg:pt-14"
      aria-label="About Om Janahithaya English Medium School Bantwal"
    >
      <div ref={contentRef} className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <motion.div
            variants={reduceMotion ? enterInstant : enter}
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={enterViewport}
            className="lg:col-span-6"
          >
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent-deep">
              About the school
            </p>
            <h2
              ref={headlineRef}
              className="font-heading text-[2.75rem] font-black leading-[1.08] tracking-tight text-primary sm:text-[3rem] lg:text-[3.875rem]"
            >
              {HEADLINE.map((word, i) => {
                const step = 1 / HEADLINE.length;
                return (
                  <span key={word.text}>
                    <PaintedWord
                      word={word}
                      progress={headlineProgress}
                      range={[i * step * 0.8, i * step * 0.8 + step]}
                      reduceMotion={reduceMotion}
                    />
                    {i < HEADLINE.length - 1 && ' '}
                    {/* Fixed three-line break from sm up; phones wrap naturally */}
                    {word.breakAfter && <br className="hidden sm:inline" />}
                  </span>
                );
              })}
            </h2>
          </motion.div>

          <motion.div
            variants={reduceMotion ? enterInstant : enter}
            custom={0.1}
            initial="hidden"
            whileInView="visible"
            viewport={enterViewport}
            className="lg:col-span-5 lg:col-start-8 lg:pt-12"
          >
            <p className="text-base leading-relaxed text-slate-600 lg:text-lg">
              Since {SCHOOL.established}, {SCHOOL.aboutParagraph1}
            </p>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {SCHOOL.aboutParagraph2}
            </p>

            <Link
              href="/about"
              className="group mt-8 inline-flex items-center gap-3 rounded-full bg-primary py-1.5 pl-6 pr-1.5 text-sm font-bold text-white transition-colors hover:bg-primary-light"
            >
              Explore our story
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent transition-transform duration-300 group-hover:-rotate-45">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>
        </div>
      </div>

      <motion.div
        ref={photoRef}
        variants={reduceMotion ? enterInstant : enter}
        custom={0.2}
        initial="hidden"
        whileInView="visible"
        viewport={enterViewport}
        className="relative mt-14 lg:mt-20"
      >
        <motion.div
          style={{ clipPath: animate ? clipPath : staticClip }}
          className="relative aspect-[3/2] w-full overflow-hidden bg-slate-100 sm:aspect-[2/1] lg:aspect-auto lg:h-[min(42.857vw,680px)]"
        >
          <motion.div
            className="absolute inset-0 origin-[50%_40%]"
            style={{ scale: animate ? imageScale : 1 }}
          >
            <Image
              src="/images/school-front.jpg"
              alt="Om Janahithaya English Medium School main block and courtyard, Arala, Bantwal"
              fill
              className="object-cover object-[50%_40%]"
              sizes="100vw"
            />
          </motion.div>
        </motion.div>

        {/* Rotating stamp — decorative */}
        {/* Sits on the photo's starting top-right corner; fades out early in the expansion */}
        <motion.div
          aria-hidden="true"
          style={{
            right: edges.right + 24,
            ...(animate ? { opacity: badgeOpacity, scale: badgeScale } : {}),
          }}
          className="absolute -top-12 z-10 h-24 w-24 sm:-top-14 sm:h-28 sm:w-28 lg:-top-16 lg:h-32 lg:w-32"
        >
          <svg viewBox="0 0 100 100" className="h-full w-full animate-spin-slow motion-reduce:animate-none">
            <circle cx="50" cy="50" r="50" className="fill-primary" />
            <defs>
              <path id="about-stamp-circle" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
            </defs>
            <text className="fill-white text-[9.5px] font-bold uppercase tracking-[0.2em]">
              <textPath href="#about-stamp-circle">
                {/* TODO: year needs confirming with the school */}
                Est. {SCHOOL.established} · Arala · Bantwal ·
              </textPath>
            </text>
          </svg>
          <Star className="absolute inset-0 m-auto h-7 w-7 text-accent lg:h-9 lg:w-9" />
        </motion.div>
      </motion.div>
    </section>
  );
}
