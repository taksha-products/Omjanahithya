'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { GALLERY_PREVIEW_IMAGES } from '@/lib/constants';
import { VIDEOS } from '@/lib/images';
import SectionLabel from '@/components/shared/SectionLabel';
import LazyVideo from '@/components/shared/LazyVideo';
import Lightbox, { type LightboxImage } from '@/components/shared/Lightbox';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

// Photos for the floating cards; the category doubles as the hover caption
const PHOTOS: LightboxImage[] = GALLERY_PREVIEW_IMAGES.slice(0, 6).map((image) => ({
  src: image.src,
  alt: image.alt,
  caption: image.category,
}));

// Scattered placement for the six side cards (desktop). `y` is each card's own parallax
// range in px, so neighbouring cards drift past each other at different speeds.
const CARDS: {
  photo: number;
  side: 'left' | 'right';
  rotate: number;
  className: string;
  aspect: string;
  y: [number, number];
}[] = [
  // Ranges are chosen so a card never drifts more than its top gap into the card above
  { photo: 0, side: 'left', rotate: -3, className: 'w-[92%]', aspect: 'aspect-[4/5]', y: [40, -80] },
  { photo: 1, side: 'left', rotate: 2, className: 'ml-auto mt-14 w-[78%]', aspect: 'aspect-square', y: [100, -40] },
  { photo: 2, side: 'left', rotate: -1.5, className: 'mt-14 w-[86%]', aspect: 'aspect-[4/3]', y: [60, -100] },
  { photo: 3, side: 'right', rotate: 2.5, className: 'ml-auto mt-16 w-[84%]', aspect: 'aspect-[4/3]', y: [80, -40] },
  { photo: 4, side: 'right', rotate: -2, className: 'mt-14 w-[92%]', aspect: 'aspect-[4/5]', y: [120, -80] },
  { photo: 5, side: 'right', rotate: 3, className: 'ml-auto mt-14 w-[76%]', aspect: 'aspect-square', y: [60, -100] },
];

const MARQUEE_TOP = ['Learn', 'Play', 'Grow', 'Annual Day', 'Sports Meet', 'Science Fair', 'Cultural Fest', 'Field Trips'];
const MARQUEE_BOTTOM = ['Classrooms', 'Labs', 'Library', 'Celebrations', 'Friendships', 'Discovery', 'Arala Campus'];

function PhotoCard({
  index,
  card,
  progress,
  reduceMotion,
  onOpen,
}: {
  index: number;
  card: (typeof CARDS)[number];
  progress: MotionValue<number>;
  reduceMotion: boolean;
  onOpen: (photo: number) => void;
}) {
  const y = useTransform(progress, [0, 1], card.y);
  const photo = PHOTOS[card.photo];

  return (
    <motion.div style={reduceMotion ? undefined : { y }} className={card.className}>
      <motion.button
        type="button"
        onClick={() => onOpen(card.photo)}
        aria-label={`Open photo: ${photo.alt}`}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9, rotate: card.rotate }}
        whileInView={{ opacity: 1, scale: 1, rotate: card.rotate }}
        whileHover={reduceMotion ? undefined : { scale: 1.05, rotate: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: (index % 3) * 0.1 }}
        style={{ rotate: card.rotate }}
        className={`group relative block w-full ${card.aspect} rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4`}
      >
        {/* Shadows as separate layers so hover only animates opacity */}
        <span aria-hidden="true" className="absolute inset-0 rounded-2xl shadow-lg shadow-primary/10" />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl opacity-0 shadow-2xl shadow-primary/30 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span className="absolute inset-0 overflow-hidden rounded-2xl bg-slate-100">
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1280px) 260px, 20vw" className="object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/80 to-transparent px-4 pb-3 pt-8 text-sm font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            {photo.caption}
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}

function CentreMedia({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-video overflow-hidden rounded-3xl bg-primary shadow-2xl shadow-primary/20 ${className}`}>
      <LazyVideo
        src={VIDEOS.heroDrone720}
        poster={VIDEOS.heroDronePoster}
        className="absolute inset-0 h-full w-full object-cover"
        aria-label="Aerial drone footage of the Om Janahithaya campus in Arala, Bantwal"
      />
    </div>
  );
}

function MarqueeLine({ words, reverse = false, className }: { words: string[]; reverse?: boolean; className: string }) {
  return (
    <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={reverse ? { animationDirection: 'reverse' } : undefined}>
      {[0, 1].map((copy) => (
        <ul key={copy} className={`flex shrink-0 items-center ${className}`}>
          {words.map((word) => (
            <li key={word} className="flex items-center whitespace-nowrap">
              <span className="px-5 lg:px-7">{word}</span>
              <span className="text-accent">✦</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function GalleryPreview() {
  const reduceMotion = useHydratedReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  const centreScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1, 1.08]);
  // Side columns open outwards around the growing centre card
  const leftX = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const rightX = useTransform(scrollYProgress, [0, 1], [0, 40]);

  const column = (side: 'left' | 'right') => (
    <motion.div
      style={reduceMotion ? undefined : { x: side === 'left' ? leftX : rightX }}
      className="flex flex-col"
    >
      {CARDS.map((card, i) =>
        card.side === side ? (
          <PhotoCard
            key={card.photo}
            index={i}
            card={card}
            progress={scrollYProgress}
            reduceMotion={reduceMotion}
            onOpen={setOpen}
          />
        ) : null
      )}
    </motion.div>
  );

  return (
    <>
      <section
        ref={sectionRef}
        aria-labelledby="gallery-heading"
        className="relative overflow-clip bg-white py-16 md:py-24"
      >
        <div className="container-custom">
          <motion.div
            className="mb-12 text-center md:mb-16"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <SectionLabel>Our Gallery</SectionLabel>
            <h2 id="gallery-heading" className="mt-4">
              Life at <span className="text-accent">Om Janahithaya</span>
            </h2>
            <p className="body-lg mx-auto mt-4 max-w-2xl">
              Glimpses of campus life, classrooms, and celebrations
            </p>
          </motion.div>

          {/* Desktop: scattered photo columns around a growing centre card */}
          <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,2.75fr)_minmax(0,1fr)] items-center gap-8 md:grid lg:gap-12">
            {column('left')}
            <div className="flex flex-col items-center">
              <motion.div style={reduceMotion ? undefined : { scale: centreScale }} className="relative z-10 w-full">
                <CentreMedia />
              </motion.div>
              <Link href="/gallery" className="btn-primary mt-12">
                View Full Gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {column('right')}
          </div>

          {/* Mobile: video on top, then a two-column masonry of photos */}
          <div className="md:hidden">
            <CentreMedia />
            <div className="mt-4 columns-2 gap-3">
              {CARDS.map((card) => {
                const photo = PHOTOS[card.photo];
                return (
                  <button
                    key={card.photo}
                    type="button"
                    onClick={() => setOpen(card.photo)}
                    aria-label={`Open photo: ${photo.alt}`}
                    className={`relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-slate-100 ${card.aspect} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
                  >
                    <Image src={photo.src} alt={photo.alt} fill sizes="50vw" className="object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/80 to-transparent px-3 pb-2 pt-6 text-left text-xs font-semibold text-white">
                      {photo.caption}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 text-center">
              <Link href="/gallery" className="btn-primary">
                View Full Gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee band: pure CSS loop, content duplicated so it never gaps; pauses on hover */}
      <div aria-hidden="true" className="group overflow-hidden bg-primary py-6 lg:py-8">
        <MarqueeLine words={MARQUEE_TOP} className="font-heading text-2xl font-black uppercase tracking-tight text-white lg:text-4xl" />
        <div className="mt-3 lg:mt-4">
          <MarqueeLine words={MARQUEE_BOTTOM} reverse className="font-heading text-base font-bold uppercase tracking-[0.2em] text-white/50 lg:text-lg" />
        </div>
      </div>

      <Lightbox images={PHOTOS} index={open} onClose={() => setOpen(null)} onIndexChange={setOpen} />
    </>
  );
}
