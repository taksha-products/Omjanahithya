'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { PROGRAMS as PROGRAMS_DATA } from '@/lib/constants';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

const PROGRAM_META: Record<
  string,
  {
    label: string;
    title: string;
    age: string;
    points: string[];
    href: string;
  }
> = {
  nursery: {
    label: 'Nursery',
    title: 'Early Years — Pre-Primary',
    age: 'Ages 3–4',
    points: ['Structured play & storytelling', 'Phonics and early numeracy', 'Social skill development'],
    href: '/academics#pre-primary',
  },
  lkg: {
    label: 'LKG',
    title: 'Foundation Stage — Lower Kindergarten',
    age: 'Ages 4–5',
    points: ['Alphabet & number recognition', 'Rhymes, art & craft', 'Building classroom confidence'],
    href: '/academics#pre-primary',
  },
  ukg: {
    label: 'UKG',
    title: 'Preparatory Stage — Upper Kindergarten',
    age: 'Ages 5–6',
    points: ['Reading & writing readiness', 'Basic maths concepts', 'School routine & discipline'],
    href: '/academics#pre-primary',
  },
  primary: {
    label: 'Class 1–5',
    title: 'Primary Years',
    age: 'Ages 6–11',
    points: ['Karnataka State Board syllabus', 'English medium instruction', 'Co-curricular & sports'],
    href: '/academics#primary',
  },
  'upper-primary': {
    label: 'Class 6–8',
    title: 'Middle School',
    age: 'Ages 11–14',
    points: ['Science & Maths depth', 'Computer lab sessions', 'Leadership & cultural programs'],
    href: '/academics#upper-primary',
  },
  secondary: {
    label: 'Class 9–10',
    title: 'SSLC Preparation',
    age: 'Ages 14–16',
    points: ['98% board pass rate', 'Regular mock exams & tests', 'Personal mentoring & guidance'],
    href: '/academics#secondary',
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
    photo: program.image,
  };
});

const EASE = [0.22, 1, 0.36, 1] as const;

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

export default function ProgramsSection() {
  const reduceMotion = useHydratedReducedMotion();
  const timelineRef = useRef<HTMLOListElement>(null);
  const [height, setHeight] = useState(0);
  // Where each step's badge sits along the timeline, as a 0–1 fraction of its height
  const [stops, setStops] = useState<number[]>([]);
  const [reached, setReached] = useState(-1);

  // Progress runs from the timeline's top to its bottom passing the middle of the screen,
  // so the dot always sits at screen centre while it travels
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start center', 'end center'] });
  const dotY = useTransform(scrollYProgress, (p) => p * height);

  useEffect(() => {
    const list = timelineRef.current;
    if (!list) return;
    const measure = () => {
      const h = list.offsetHeight;
      const listTop = list.getBoundingClientRect().top;
      setHeight(h);
      // Measured against the list itself (offsetTop would be relative to each <li>)
      setStops(
        Array.from(list.querySelectorAll<HTMLElement>('[data-step-badge]')).map((badge) => {
          const r = badge.getBoundingClientRect();
          return (r.top + r.height / 2 - listTop) / h;
        })
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  // A step is reached once the dot passes its badge; steps stay revealed after that
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    let last = -1;
    stops.forEach((stop, i) => {
      if (p >= stop - 0.01) last = i;
    });
    setReached((r) => Math.max(r, last));
  });

  return (
    <section
      id="programs"
      className="bg-[#F8F9FB] py-20 lg:py-28"
      aria-label="Academic programs at Om Janahithaya English Medium School Bantwal"
    >
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="mb-16 text-center lg:mb-20">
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

        <ol ref={timelineRef} className="relative">
          {/* Track and its scroll-filled overlay; left on phones, centred from md up */}
          <div aria-hidden="true" className="absolute inset-y-0 left-5 w-px bg-primary/15 md:left-1/2">
            <motion.div
              style={reduceMotion ? undefined : { scaleY: scrollYProgress }}
              className="absolute inset-0 origin-top bg-accent"
            />
            {!reduceMotion && (
              // Outer box carries the scroll transform; the inner dot centres itself on the line
              <motion.div style={{ y: dotY }} className="absolute left-0 top-0 z-20">
                <div className="h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_6px_rgba(249,115,22,0.18),0_0_24px_rgba(249,115,22,0.65)]" />
              </motion.div>
            )}
          </div>

          {PROGRAMS.map((prog, i) => {
            const lit = reduceMotion || reached >= i;
            const flip = i % 2 === 1;
            const number = String(i + 1).padStart(3, '0');

            return (
              <li key={prog.id} className="relative pb-16 last:pb-0 md:pb-24">
                {/* Step badge sits on the line */}
                <div className="mb-6 flex md:mb-10 md:justify-center">
                  <span
                    data-step-badge
                    className={`relative z-10 ml-5 flex h-10 -translate-x-1/2 md:ml-0 md:translate-x-0 min-w-[3.5rem] items-center justify-center rounded-[10px] border px-2 font-heading text-sm font-bold tabular-nums transition-all duration-500 ${
                      lit
                        ? 'border-accent bg-accent text-white shadow-[0_0_20px_rgba(249,115,22,0.45)]'
                        : 'border-primary/15 bg-white text-primary/40'
                    }`}
                  >
                    {number}
                  </span>
                </div>

                <motion.div
                  initial={false}
                  animate={lit ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE }}
                  className="grid grid-cols-1 gap-6 pl-12 md:grid-cols-2 md:items-center md:gap-24 md:pl-0"
                >
                  <div className={flip ? 'md:order-2' : ''}>
                    <div
                      className={`relative aspect-[3/2] overflow-hidden rounded-2xl shadow-xl shadow-primary/10 ${
                        flip ? 'md:rotate-[0.6deg]' : 'md:-rotate-[0.6deg]'
                      }`}
                    >
                      <Image
                        src={prog.photo}
                        alt={`${prog.title} at Om Janahithaya School Bantwal`}
                        fill
                        sizes="(min-width: 768px) 45vw, 85vw"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className={flip ? 'md:order-1' : ''}>
                    <div className="mb-3 flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full bg-accent/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent-deep">
                        {prog.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{prog.age}</span>
                    </div>
                    <h3 className="font-heading text-2xl font-black leading-snug tracking-tight text-primary lg:text-3xl">
                      {prog.title}
                    </h3>
                    <p className={`mt-3 text-base leading-relaxed ${DESC}`}>{prog.desc}</p>
                    <ul className="mt-5 space-y-2">
                      {prog.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={3} aria-hidden="true" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={prog.href}
                      className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-accent-deep"
                    >
                      Learn more about {prog.label}
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </motion.div>
              </li>
            );
          })}
        </ol>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gray-100 bg-white px-6 py-5 shadow-sm sm:flex-row sm:items-center">
          <div>
            <p className="text-base font-black text-primary">
              A Strong Foundation. <span className="text-accent-deep">A Bright Future.</span>
            </p>
            <p className="mt-0.5 text-sm text-slate-500">
              Empowering students at every stage with knowledge, values, and confidence for life.
            </p>
          </div>
          <Link
            href="/admissions"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-orange-500"
          >
            Explore Admissions
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
