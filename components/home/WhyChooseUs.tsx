'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { RESULTS_PERCENT, SCHOOL, YEARS_OF_EXCELLENCE } from '@/lib/constants';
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

/** True from lg up, where the cards sit side by side and the stagger reads as one sequence */
function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

/** Counts up from 0 the first time it comes on screen; reduced motion shows the final value */
function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useHydratedReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) return setValue(to);
    const controls = animate(0, to, { duration: 1.4, ease: 'easeOut', onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduceMotion, to]);

  return (
    <>
      <span className="sr-only">
        {to}
        {suffix}
      </span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {value}
        {suffix}
      </span>
    </>
  );
}

/**
 * Card shell: staggered fade-up on scroll (once). The entrance runs on the outer element so
 * framer-motion's inline transform never overrides the CSS hover lift on the inner one.
 * `frame` sizes the card, `className` styles it.
 */
function Card({
  index,
  frame = '',
  className,
  children,
}: {
  index: number;
  frame?: string;
  className: string;
  children: ReactNode;
}) {
  const reduceMotion = useHydratedReducedMotion();
  const desktop = useIsDesktop();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      // Stacked on mobile each card enters on its own, so only stagger the desktop grid
      transition={{ duration: 0.6, ease: EASE, delay: desktop ? index * 0.08 : 0 }}
      className={`h-full ${frame}`}
    >
      <div className={`group relative isolate h-full overflow-hidden rounded-3xl ${className}`}>{children}</div>
    </motion.div>
  );
}

const BOTTOM_FADE =
  'linear-gradient(to top, rgba(15,27,53,0.85) 0%, rgba(15,27,53,0.45) 30%, rgba(15,27,53,0) 55%)';
const BOTTOM_FADE_HOVER = 'linear-gradient(to top, rgba(15,27,53,0.25) 0%, rgba(15,27,53,0.15) 30%, rgba(15,27,53,0) 55%)';

/** Photo card: image fills the card, navy fade from the bottom keeps the text readable */
function PhotoCard({
  index,
  title,
  description,
  photo,
  alt,
  position = 'center',
  sizes,
  frame = '',
}: {
  index: number;
  title: string;
  description: string;
  photo: string;
  alt: string;
  /** object-position, so faces stay in frame when the card crops the photo */
  position?: string;
  sizes: string;
  /** extra sizing classes for the card */
  frame?: string;
}) {
  return (
    <Card index={index} frame={`aspect-[4/3] sm:aspect-auto ${frame}`} className="bg-primary">
      <Image
        src={photo}
        alt={alt}
        fill
        sizes={sizes}
        style={{ objectPosition: position }}
        className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      {/* Bottom-only fade: nothing over the top half, so faces keep their natural colour */}
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: BOTTOM_FADE }} />
      {/* Hover: the same bottom band gets a little deeper */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: BOTTOM_FADE_HOVER }}
      />
      {/* Soft navy halo around the letters keeps them readable over bright patches without tinting
          the photo (a little stronger on phones, where the whole 4:3 photo shows and the text block
          is taller). 28px titles on phones keep "Experienced Faculty" on one line, inside the fade. */}
      <div className="flex h-full flex-col justify-end p-6 [text-shadow:0_1px_3px_rgba(15,27,53,0.75),0_2px_24px_rgba(15,27,53,0.75)] sm:[text-shadow:0_1px_3px_rgba(15,27,53,0.6),0_2px_18px_rgba(15,27,53,0.5)] lg:p-7">
        <h3 className="font-heading text-[28px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">{title}</h3>
        <p className="mt-1.5 max-w-lg text-base leading-relaxed text-white sm:text-white/85">{description}</p>
      </div>
    </Card>
  );
}

/**
 * White card: text across the top, sketch bleeding off the bottom-right corner.
 *
 * The sketch is ~70% of the card width (capped at 280px for wide tablet cards), placed at
 * right -8% / bottom -10%. Its drawing starts ~5% down the image, so the drawing's top sits at
 * 1.1·H − 0.95·S (H = card height, S = sketch size). The spacer under the text reserves
 * (gap + 0.95·S) / 1.1, measured in container units of the card's own width, which keeps the
 * drawing below the text at every width — including on hover, when it rises ~9px.
 */
const SKETCH_SIZE = 'min(70cqw, 280px)';
const SKETCH_GAP = '20px';

function SketchCard({
  index,
  title,
  description,
  sketch,
}: {
  index: number;
  title: string;
  description: string;
  sketch: string;
}) {
  return (
    <Card
      index={index}
      frame="[container-type:inline-size]"
      className="flex flex-col bg-white ring-1 ring-primary/5 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative z-10 p-6 pb-0">
        <h3 className="font-heading text-2xl font-bold leading-tight tracking-tight text-primary">{title}</h3>
        <p className="mt-2 max-w-[26ch] text-[15px] leading-relaxed text-slate-600">{description}</p>
      </div>
      {/* Reserves room for the sketch so it never reaches the text */}
      <div aria-hidden="true" className="shrink-0" style={{ height: `calc((${SKETCH_GAP} + 0.95 * ${SKETCH_SIZE}) / 1.1)` }} />
      <div
        aria-hidden="true"
        className="absolute bottom-[-10%] right-[-8%] aspect-square transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100"
        style={{ width: SKETCH_SIZE }}
      >
        <Image src={sketch} alt="" fill sizes="280px" className="object-contain mix-blend-multiply" />
      </div>
    </Card>
  );
}

export default function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      className="relative bg-[#F8F9FB] py-16 lg:py-20"
      aria-label="Why choose Om Janahithaya School"
    >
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

        {/* Bento grid: stacked on phones, 2 columns on tablets, 3 columns on small laptops
            (keeps the small cards ~300px wide so text and sketches fit), 4 x 3 from 1280px.
            Rows grow to fit the sketch cards, which need extra height to keep the drawing clear of the text. */}
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:auto-rows-[minmax(220px,auto)] sm:grid-cols-2 sm:grid-flow-row-dense lg:mt-12 lg:auto-rows-[minmax(210px,auto)] lg:grid-cols-3 xl:min-h-[min(78vh,660px)] xl:auto-rows-auto xl:grid-cols-4 xl:grid-rows-[repeat(3,minmax(auto,1fr))]">
          {/* 1 — Experienced Faculty (big photo) */}
          <li className="sm:col-span-2 sm:row-span-2">
            <PhotoCard
              index={0}
              title="Experienced Faculty"
              description={`${SCHOOL.teacherCount} dedicated teachers with years of classroom expertise`}
              photo="/images/why/faculty.webp"
              alt="Teacher explaining a passage in a textbook to a group of students around a classroom desk"
              position="center 40%"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          </li>

          {/* 2 — Outstanding Results (navy) */}
          <li>
            <Card index={1} frame="min-h-[240px] sm:min-h-0" className="flex flex-col justify-end bg-primary p-6 pt-8">
              {/* 84px so "100%" fits the ~244px text area of the narrowest card */}
              <p className="font-heading text-[84px] font-black leading-none tracking-tight text-white">
                <CountUp to={RESULTS_PERCENT} suffix="%" />
              </p>
              <h3 className="mt-3 text-sm font-bold uppercase tracking-widest text-accent">SSLC pass rate</h3>
              <p className="mt-1 text-sm text-white/60">Year after year</p>
            </Card>
          </li>

          {/* 3 — Affordable Education (white + sketch) */}
          <li>
            <SketchCard
              index={2}
              title="Affordable Education"
              description="Quality schooling within reach of every family in Bantwal"
              sketch="/images/why/affordable.webp"
            />
          </li>

          {/* 4 — Smart Classrooms (wide photo) */}
          <li className="sm:col-span-2">
            <PhotoCard
              index={3}
              title="Smart Classrooms"
              description="Interactive digital boards that make lessons come alive"
              photo="/images/why/smart-class.webp"
              alt="Student pointing at shapes on a smart board while her teacher guides her and classmates watch"
              position="center 30%"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          </li>

          {/* 5 — Holistic Development (white + sketch) */}
          <li>
            <SketchCard
              index={4}
              title="Holistic Development"
              description="Sports, arts, culture and co-curricular activities"
              sketch="/images/why/holistic.webp"
            />
          </li>

          {/* 6 — Safe & Nurturing (wide photo) */}
          <li className="sm:col-span-2">
            <PhotoCard
              index={5}
              title="Safe & Nurturing"
              description="A secure, caring campus where every child is known by name"
              photo="/images/why/safe-campus.webp"
              alt="Teacher walking two young students in through the school gate, with a guard watching over"
              position="center 30%"
              // At 1024–1279 its row is otherwise ~210px (3:1), which puts the children's faces behind the title
              frame="lg:min-h-[280px] xl:min-h-0"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          </li>

          {/* 7 — Years of excellence (orange) */}
          <li>
            <Card index={6} frame="min-h-[240px] sm:min-h-0" className="flex flex-col justify-end bg-accent p-6 pt-8">
              {/* Fine diagonal lines, fading in from the bottom-right corner */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 14px)',
                  maskImage: 'linear-gradient(to top left, #000 0%, transparent 70%)',
                  WebkitMaskImage: 'linear-gradient(to top left, #000 0%, transparent 70%)',
                }}
              />
              <p className="font-heading text-8xl font-black leading-none tracking-tight text-white">
                <CountUp to={YEARS_OF_EXCELLENCE} suffix="+" />
              </p>
              <h3 className="mt-3 text-base font-bold text-white">Years of excellence</h3>
              <p className="mt-0.5 text-sm text-white/80">Trusted across Dakshina Kannada</p>
            </Card>
          </li>
        </ul>
      </div>
    </section>
  );
}
