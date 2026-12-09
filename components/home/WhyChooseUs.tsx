'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import {
  Users,
  Trophy,
  GraduationCap,
  Palette,
  Monitor,
  Shield,
  ArrowRight,
  Award,
  type LucideIcon,
} from 'lucide-react';
import FactsMarquee from '@/components/home/FactsMarquee';
import { IMAGES } from '@/lib/images';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE, delay: d },
  }),
};

const cardIn = {
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, ease: EASE, delay: 0.08 * i },
  }),
};

/** Counts up from 0 to `to` the first time it comes on screen */
function CountUp({ to, suffix = '', prefix = '' }: { to: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useHydratedReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) return setValue(to);
    const controls = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduceMotion, to]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

/** Shared bento tile: entrance, hover lift and a soft spotlight that follows the cursor */
function Tile({
  index,
  className = '',
  spotlight = 'rgba(255,255,255,0.18)',
  children,
}: {
  index: number;
  className?: string;
  spotlight?: string;
  children: ReactNode;
}) {
  const reduceMotion = useHydratedReducedMotion();
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      variants={cardIn}
      custom={index}
      initial={reduceMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      onMouseMove={onMove}
      className={`group relative isolate overflow-hidden rounded-3xl shadow-sm ring-1 ring-primary/5 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/15 motion-reduce:hover:translate-y-0 ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(320px circle at var(--x, 50%) var(--y, 50%), ${spotlight}, transparent 70%)` }}
      />
    </motion.div>
  );
}

function IconChip({ icon: Icon, tone = 'accent' }: { icon: LucideIcon; tone?: 'accent' | 'white' | 'glass' }) {
  const tones = {
    accent: 'bg-accent text-white shadow-lg shadow-accent/30',
    white: 'bg-white text-accent',
    glass: 'border border-white/30 bg-white/15 text-white backdrop-blur',
  };
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${tones[tone]}`}
    >
      <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

const Num = ({ n, light = false }: { n: number; light?: boolean }) => (
  <span className={`font-heading text-xs font-bold tabular-nums tracking-widest ${light ? 'text-white/70' : 'text-accent-deep'}`}>
    {String(n).padStart(2, '0')}
  </span>
);

/** Photo tile: image zooms on hover, text sits on a dark fade */
function PhotoTile({
  index,
  n,
  icon,
  title,
  description,
  photo,
  alt,
  sizes,
  className,
  big = false,
}: {
  index: number;
  n: number;
  icon: LucideIcon;
  title: string;
  description: string;
  photo: string;
  alt: string;
  sizes: string;
  className: string;
  big?: boolean;
}) {
  return (
    <Tile index={index} className={`bg-primary ${className}`}>
      <Image
        src={photo}
        alt={alt}
        fill
        sizes={sizes}
        className="-z-10 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-primary/95 via-primary/35 to-primary/5" />
      <div className="flex h-full flex-col justify-between p-4 sm:p-5 lg:p-6">
        <div className="flex items-center justify-between">
          <IconChip icon={icon} tone="glass" />
          <Num n={n} light />
        </div>
        <div>
          <h3
            className={`font-heading font-black leading-tight tracking-tight text-white ${
              big ? 'text-2xl lg:text-4xl' : 'text-xl lg:text-2xl'
            }`}
          >
            {title}
          </h3>
          <p className={`mt-1.5 max-w-sm leading-relaxed text-white/80 ${big ? 'text-sm lg:text-base' : 'text-sm'}`}>
            {description}
          </p>
        </div>
      </div>
    </Tile>
  );
}

export default function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      className="relative bg-[#F8F9FB] py-16 lg:py-20"
      aria-label="Why choose Om Janahithaya School"
    >
      <FactsMarquee className="mb-12 lg:mb-14" />

      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Header: title left, intro + CTAs right */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <motion.span
              variants={fadeUp}
              custom={0}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mb-4 inline-block rounded-full border border-accent/30 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent-deep"
            >
              Why Choose Us
            </motion.span>
            <motion.h2
              variants={fadeUp}
              custom={0.08}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="font-heading text-4xl font-black leading-[1.08] tracking-tight text-primary lg:text-5xl"
            >
              Why Bantwal&apos;s Parents Choose{' '}
              <span className="text-accent">Om Janahithaya</span>
            </motion.h2>
          </div>

          <motion.div
            variants={fadeUp}
            custom={0.14}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="lg:col-span-5"
          >
            <p className="text-base leading-relaxed text-slate-600">
              Providing academic excellence, character development, and a nurturing
              environment for every child in Bantwal.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/admissions" className="btn-primary">
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Schedule a Visit
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bento grid — 4 columns x 3 rows on desktop */}
        {/* TODO: Smart Classrooms and Holistic Development use stock photos — swap in real ones */}
        <ul className="mt-10 grid auto-rows-[250px] sm:auto-rows-[200px] grid-flow-row-dense grid-cols-2 gap-4 lg:mt-12 lg:grid-cols-4 lg:grid-rows-[repeat(3,minmax(0,1fr))] lg:auto-rows-auto lg:h-[min(78vh,660px)] lg:min-h-[560px]">
          {/* 01 — big photo */}
          <li className="col-span-2 row-span-2">
            <PhotoTile
              index={0}
              n={1}
              big
              icon={Users}
              title="Experienced Faculty"
              description="30+ dedicated teachers with years of classroom expertise"
              photo="/images/teacher-students.png"
              alt="Teacher guiding students through a lesson at Om Janahithaya School"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full"
            />
          </li>

          {/* 02 — results stat (navy) */}
          <li className="col-span-1">
            <Tile index={1} className="h-full bg-primary" spotlight="rgba(249,115,22,0.25)">
              <div className="flex h-full flex-col justify-between p-4 sm:p-5 lg:p-6">
                <div className="flex items-center justify-between">
                  <IconChip icon={Trophy} />
                  <Num n={2} light />
                </div>
                <div>
                  <p className="font-heading whitespace-nowrap text-3xl font-black leading-none text-white sm:text-4xl lg:text-5xl">
                    95–<CountUp to={98} suffix="%" />
                  </p>
                  <h3 className="mt-2 font-heading text-sm font-bold sm:text-base text-white">Outstanding Results</h3>
                  <p className="text-xs text-white/70">SSLC board pass rate, year after year</p>
                </div>
              </div>
            </Tile>
          </li>

          {/* 03 — affordable (orange) */}
          <li className="col-span-1">
            <Tile index={2} className="h-full bg-accent" spotlight="rgba(255,255,255,0.3)">
              <div className="flex h-full flex-col justify-between p-4 sm:p-5 lg:p-6">
                <div className="flex items-center justify-between">
                  <IconChip icon={GraduationCap} tone="white" />
                  <Num n={3} light />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-black leading-tight text-white sm:text-xl lg:text-2xl">
                    Affordable Education
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:text-sm">
                    Quality schooling accessible to every family in Bantwal
                  </p>
                </div>
              </div>
            </Tile>
          </li>

          {/* 04 — smart classrooms (wide photo) */}
          <li className="col-span-2">
            <PhotoTile
              index={3}
              n={4}
              icon={Monitor}
              title="Smart Classrooms"
              description="Technology-enabled learning environment for modern students"
              photo={IMAGES.computerLab}
              alt="Students learning in a computer lab"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full"
            />
          </li>

          {/* 05 — holistic (white) */}
          <li className="col-span-1">
            <Tile index={4} className="h-full bg-white" spotlight="rgba(249,115,22,0.12)">
              <div className="flex h-full flex-col justify-between p-4 sm:p-5 lg:p-6">
                <div className="flex items-center justify-between">
                  <IconChip icon={Palette} />
                  <Num n={5} />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-black leading-tight text-primary sm:text-xl lg:text-2xl">
                    Holistic Development
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    Sports, arts, cultural events, and co-curricular activities
                  </p>
                </div>
              </div>
            </Tile>
          </li>

          {/* 06 — safe campus (wide photo) */}
          <li className="col-span-2">
            <PhotoTile
              index={5}
              n={6}
              icon={Shield}
              title="Safe & Nurturing"
              description="Safe campus with caring environment for every child"
              photo="/images/results/campus-aerial-main-block.jpg"
              alt="Aerial view of the enclosed Om Janahithaya campus and main block in Arala"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full"
            />
          </li>

          {/* Years of excellence (soft orange) */}
          <li className="col-span-1">
            <Tile index={6} className="h-full bg-accent/10" spotlight="rgba(249,115,22,0.18)">
              <div className="flex h-full flex-col justify-between p-4 sm:p-5 lg:p-6">
                <IconChip icon={Award} />
                <div>
                  <p className="font-heading text-3xl font-black leading-none text-accent sm:text-4xl lg:text-5xl">
                    <CountUp to={25} suffix="+" />
                  </p>
                  <p className="mt-2 font-heading text-sm font-bold sm:text-base text-primary">Years of Excellence</p>
                  <p className="text-xs text-slate-600">Trusted by families across Dakshina Kannada</p>
                </div>
              </div>
            </Tile>
          </li>
        </ul>
      </div>
    </section>
  );
}
