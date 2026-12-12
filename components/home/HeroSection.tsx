'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';
import { Play } from 'lucide-react';
import { VIDEOS } from '@/lib/images';


const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay },
  }),
};

export default function HeroSection() {
  const reduceMotion = useHydratedReducedMotion();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isMobileRef = useRef(false);
  // Set once the page has loaded and the video is allowed to play
  const videoStartedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => (isMobileRef.current = mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Start the video only after the page has loaded, so it doesn't take bandwidth from the
  // images further down. The poster shows until then.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let timer: number | undefined;
    const start = () => {
      timer = window.setTimeout(() => {
        videoStartedRef.current = true;
        video.preload = 'auto';
        video.load();
        video.play().catch(() => {});
      }, 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (timer) window.clearTimeout(timer);
    };
  }, []);
  // The hero is sticky, so its own offset moves while stuck. Measure from a
  // non-sticky marker placed just before it: 0 = hero at rest, 1 = fully covered.
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (y) => {
    const marker = sentinelRef.current;
    const hero = heroRef.current;
    if (!marker || !hero || !hero.offsetHeight) return 0;
    const start = marker.getBoundingClientRect().top + y;
    return Math.min(Math.max((y - start) / hero.offsetHeight, 0), 1);
  });
  const scale = useTransform(progress, (p) => 1 - p * (isMobileRef.current ? 0.05 : 0.08));
  const coverOpacity = useTransform(progress, [0, 1], [0, 0.5]);
  const contentOpacity = useTransform(progress, [0, 0.6], [1, 0]);
  const contentY = useTransform(progress, [0, 0.6], [0, -60]);

  // Pause the video while the hero is fully covered
  useMotionValueEvent(progress, 'change', (p) => {
    const video = videoRef.current;
    if (!video || !videoStartedRef.current) return;
    if (p >= 1 && !video.paused) video.pause();
    else if (p < 1 && video.paused) video.play().catch(() => {});
  });

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" />
      <section
        ref={heroRef}
        className="sticky top-0 z-0 w-full overflow-hidden bg-[#0F1B35]"
        aria-label="Hero"
      >
        <motion.div
          style={reduceMotion ? undefined : { scale }}
          className="relative h-[620px] w-full md:h-[680px] lg:h-[720px]"
        >
          <div className="absolute inset-0 overflow-hidden">
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              preload="none"
              poster={VIDEOS.heroDronePoster}
              className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.9] contrast-[1.05]"
              aria-label="Om Janahithaya English Medium School campus aerial drone view, Arala, Bantwal, Karnataka"
            >
              <source src={VIDEOS.heroDrone720} type="video/mp4" media="(max-width: 768px)" />
              <source src={VIDEOS.heroDrone1080} type="video/mp4" />
            </video>

            {/* Mobile: text spans the full width, so darken evenly */}
            <div className="absolute inset-0 bg-[#0F1B35]/55 md:bg-transparent" aria-hidden="true" />
            {/* md+: shade only behind the text and buttons, leave the rest of the video bright */}
            <div
              className="absolute inset-0 hidden bg-gradient-to-r from-[#0F1B35]/70 via-[#0F1B35]/35 via-40% to-transparent to-65% md:block"
              aria-hidden="true"
            />
            <div
              className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-[#0F1B35]/50 to-transparent md:block"
              aria-hidden="true"
            />
          </div>

          <motion.div
            style={reduceMotion ? undefined : { opacity: contentOpacity, y: contentY }}
            className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 lg:px-8"
          >
            <div className="max-w-xl">
              <motion.p
                custom={0}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]"
              >
                Welcome to Om Janahithaya
              </motion.p>

              <motion.h1
                custom={0.1}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mb-3 font-heading font-black leading-[1.05] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
              >
                Nurturing Young Minds
                <br />
                For <span className="text-accent">A Brighter Future</span>
              </motion.h1>

              <motion.p
                custom={0.2}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mb-8 max-w-md text-base leading-relaxed text-white/75 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)] lg:text-lg"
              >
                Quality English Medium education from Nursery to Class 10 in the
                heart of Bantwal, Dakshina Kannada.
              </motion.p>

              <motion.div
                custom={0.3}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap gap-3"
              >
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-7 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-lg hover:shadow-accent/30"
                >
                  Explore Admissions
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Link>

                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2.5 rounded-lg border border-white/30 bg-[#0F1B35]/40 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:bg-white/20"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40">
                    <Play className="ml-0.5 h-3 w-3 fill-white text-white" aria-hidden="true" />
                  </span>
                  Virtual Tour
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Darkens the hero as the next section slides over it */}
          {!reduceMotion && (
            <motion.div
              aria-hidden="true"
              style={{ opacity: coverOpacity }}
              className="pointer-events-none absolute inset-0 z-20 bg-[#0F1B35]"
            />
          )}
        </motion.div>
      </section>
    </>
  );
}
