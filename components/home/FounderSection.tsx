'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

const EASE = [0.22, 1, 0.36, 1] as const;

const rise = {
  hidden: { opacity: 0, y: 28 },
  visible: (d = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: d } }),
};
const still = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
};

// Headline lines; each slides up out of its own mask
const HEADLINE: { text: string; accent?: string }[] = [
  { text: 'Rooted in Arala,' },
  { text: 'built on a' },
  { text: '', accent: "founder's vision" },
];

// Brush-stroke edge along the top of the photo section: a smooth stroke that rises gently
// from left to right, with only fine bristle fray along it (a clean brush, not torn paper).
// Points are x in %, y as a fraction of --brush (the edge's height), so it scales per breakpoint.
const BRUSH_CLIP = (() => {
  const pts: string[] = [];
  let seed = 23;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const STEPS = 360;
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    // Smooth body of the stroke: rises left to right with a soft, slow wave
    const body = 0.9 - 0.72 * Math.pow(t, 0.85) + 0.035 * Math.sin(t * Math.PI * 2.2);
    // Fine fray: sub-pixel jitter, with an occasional thin bristle flicking upward
    const fray = (rand() - 0.5) * 0.012 - (rand() > 0.94 ? rand() * 0.025 : 0);
    pts.push(`${(t * 100).toFixed(2)}% calc(var(--brush) * ${(body + fray).toFixed(4)})`);
  }
  return `polygon(${pts.join(', ')}, 100% 100%, 0% 100%)`;
})();

export default function FounderSection() {
  const reduceMotion = useHydratedReducedMotion();
  const introRef = useRef<HTMLElement>(null);
  const messageRef = useRef<HTMLElement>(null);
  const variants = reduceMotion ? still : rise;

  const { scrollYProgress: messageProgress } = useScroll({ target: messageRef, offset: ['start end', 'end start'] });
  const photoScale = useTransform(messageProgress, [0, 1], [1.18, 1]);
  const photoY = useTransform(messageProgress, [0, 1], ['-6%', '6%']);

  return (
    <>
      {/* 1 — Portrait and headline */}
      <section
        ref={introRef}
        id="founder"
        aria-labelledby="founder-heading"
        className="relative overflow-hidden bg-[#F8F9FB]"
      >
        {/* No z-index on the section itself on purpose: the photo section below (z-10) rises over
            the bottom of this one, so its brush edge cuts across the portrait (z-1) too. */}
        {/* Pencil sketch of the school as a faint, static watermark behind the founder. Multiply
            drops the sketch's white background into the section grey; the mask fades it out
            softly before the text column.
            Side by side (lg+): the centre gable sits between the founder's head and the text;
            the long 40%→52% fade lets the roof lines dissolve gradually (a short fade reads as a
            hard vertical cut at this low opacity).
            768–1023px (stacked, text first, photo below): anchored to the bottom, behind the photo. */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: "url('/images/school-sketch.webp')" }}
          className="pointer-events-none absolute inset-0 z-0 bg-no-repeat opacity-[0.08] mix-blend-multiply [-webkit-mask-image:linear-gradient(to_right,#000_0%,#000_42%,transparent_60%)] [background-position:50%_10%] [background-size:150%_auto] [mask-image:linear-gradient(to_right,#000_0%,#000_42%,transparent_60%)] md:opacity-[0.12] md:[background-position:50%_95%] md:[background-size:70%_auto] lg:[-webkit-mask-image:linear-gradient(to_right,#000_0%,#000_40%,transparent_52%)] lg:[background-position:28%_22%] lg:[mask-image:linear-gradient(to_right,#000_0%,#000_40%,transparent_52%)]"
        />

        <div className="relative z-[1] mx-auto grid max-w-7xl grid-cols-1 px-5 lg:min-h-[760px] lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="order-1 pt-20 lg:order-2 lg:col-span-6 lg:col-start-7 lg:self-center lg:pb-32 lg:pt-24">
            <motion.p
              variants={variants}
              custom={0}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-accent-deep"
            >
              Our Founder
            </motion.p>

            {/* The heading watches the viewport: the lines start clipped by their masks, so they
                can't report being in view themselves */}
            <motion.h2
              id="founder-heading"
              initial={reduceMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.5 }}
              className="font-heading text-[2.4rem] font-semibold uppercase leading-[1.04] tracking-tight text-primary sm:text-5xl lg:text-[3.5rem]"
            >
              {HEADLINE.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    variants={{
                      hidden: { y: '110%' },
                      visible: { y: '0%', transition: { duration: 0.9, ease: EASE, delay: 0.1 + i * 0.12 } },
                    }}
                    className="block"
                  >
                    {line.text}
                    {line.accent && <span className="text-accent">{line.accent}</span>}
                  </motion.span>
                </span>
              ))}
            </motion.h2>

            <motion.p
              variants={variants}
              custom={0.45}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-8 max-w-lg text-base leading-relaxed text-slate-600"
            >
              Founded by Sri Shantharama Shetty with a clear vision of providing quality education
              to future generations — and of nurturing the most creative and thoughtful minds of
              society.
            </motion.p>

            <motion.p
              variants={variants}
              custom={0.55}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-6 flex items-center gap-3 text-sm font-semibold text-primary"
            >
              <span aria-hidden="true" className="h-px w-10 bg-accent" />
              Sri Shantharama Shetty, Founder
            </motion.p>
          </div>

          {/* Portrait: transparent cut-out; its bottom disappears behind the torn photo edge */}
          <div className="relative order-2 mx-auto mt-6 w-full max-w-lg self-end lg:order-1 lg:col-span-6 lg:mx-0 lg:mt-0 lg:max-w-none">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.1, ease: EASE }}
              className="relative aspect-[6/5] lg:-ml-[16%] lg:w-[118%]"
            >
              <Image
                src="/images/founder_blackandwhite.png"
                alt="Sri Shantharama Shetty, Founder of Om Janahithaya English Medium School, Bantwal"
                fill
                sizes="(min-width: 1024px) 55vw, 95vw"
                className="object-cover object-bottom"
              />
            </motion.div>
          </div>
        </div>

      </section>

      {/* 2 — Message over the campus at golden hour */}
      <section
        ref={messageRef}
        aria-label="Founder's message"
        style={{ clipPath: BRUSH_CLIP }}
        className="relative z-10 -mt-16 flex min-h-[640px] items-end overflow-hidden bg-primary [--brush:4rem] md:-mt-24 md:items-center md:[--brush:6rem] lg:-mt-32 lg:min-h-[min(100vh,880px)] lg:[--brush:8rem]"
      >
        <motion.div
          aria-hidden="true"
          style={reduceMotion ? undefined : { scale: photoScale, y: photoY }}
          className="absolute inset-0"
        >
          <Image
            src="/images/results/campus-wide-view.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[30%_50%]"
          />
        </motion.div>
        {/* Warm golden grade, then a darker side for the text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#E8964A]/70 via-[#C8783A]/25 to-[#0F2A2A]/40 mix-blend-multiply"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#F3B06A]/25 to-transparent" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/30 to-transparent md:bg-gradient-to-l md:from-primary/85 md:via-primary/45 md:to-transparent"
        />

        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-40 md:pb-24 md:pt-40 lg:px-8 lg:pt-48">
          <div className="md:ml-auto md:w-1/2 md:pl-6">
            <motion.blockquote
              variants={variants}
              custom={0}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              className="font-heading text-2xl font-medium leading-[1.35] tracking-tight text-white [text-shadow:0_2px_24px_rgba(15,27,53,0.55)] sm:text-[1.75rem] lg:text-[2.125rem]"
            >
              &ldquo;We strive to create an atmosphere of reverence for education — where academics,
              sports, and co-curricular activities mould our learners and inspire them to be the{' '}
              <span className="text-[#FFC48A]">brightest and the best</span>.&rdquo;
            </motion.blockquote>

            <motion.div
              variants={variants}
              custom={0.2}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-8"
            >
              <p
                aria-hidden="true"
                className="text-3xl text-[#FFC48A]"
                style={{ fontFamily: 'var(--font-dancing), cursive' }}
              >
                Shantharama Shetty
              </p>
              <p className="mt-2 text-sm font-semibold text-white">Sri Shantharama Shetty</p>
              <p className="text-sm text-white/70">Founder, Om Janahithaya English Medium School</p>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
