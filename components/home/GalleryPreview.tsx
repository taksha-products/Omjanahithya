'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { GALLERY_PHOTOS } from '@/lib/galleryPhotos';
import Lightbox, { type LightboxImage } from '@/components/shared/Lightbox';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

// Image list lives in lib/galleryPhotos.ts
const PHOTOS: LightboxImage[] = GALLERY_PHOTOS.map(({ image, alt, caption }) => ({ src: image, alt, caption }));

const COUNT = PHOTOS.length;
// The ring always has 12 positions, 30° apart, whatever the number of photos: this fixes the
// curve. Photos cycle through the positions; a position swaps its photo only while it is hidden
// behind the viewer, so a photo never shows twice on screen.
const SLOTS = 12;
const STEP = 360 / SLOTS;
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Photo shown by a ring position at a given rotation: counts positions round the ring from the front. */
const photoAt = (rot: number, slot: number) => mod(slot + SLOTS * Math.round((rot / STEP - slot) / SLOTS), COUNT);
const EASE = [0.22, 1, 0.36, 1] as const;
// Card proportions: height = width × CARD_RATIO
const CARD_RATIO = 1.3;
// Continuous drift: one photo passes the centre every 2 s
const DRIFT_MS_PER_PHOTO = 2000;
// Arrow / keyboard steps take 0.8 s
const STEP_S = 0.8;

/** Signed angle of a card from the front of the ring, in [-180, 180). Card i+1 sits to the right. */
const angleOf = (rot: number, i: number) => ((((rot - i * STEP) % 360) + 540) % 360) - 180;

function RingCard({
  slot: index,
  rotation,
  radius,
  width,
  focusable,
  onOpen,
  onHover,
}: {
  slot: number;
  rotation: MotionValue<number>;
  radius: number;
  width: number;
  focusable: boolean;
  onOpen: (i: number) => void;
  /** Cursor entered (true) or left (false) this photo */
  onHover: (over: boolean) => void;
}) {
  const [photoIndex, setPhotoIndex] = useState(() => photoAt(rotation.get(), index));
  useMotionValueEvent(rotation, 'change', (r) => {
    const p = photoAt(r, index);
    setPhotoIndex((cur) => (cur === p ? cur : p));
  });
  const photo = PHOTOS[photoIndex];
  // Cards past the sides are hidden: they would sit behind the viewer
  const visibility = useTransform(rotation, (r) => (Math.abs(angleOf(r, index)) > 95 ? 'hidden' : 'visible'));
  // How centred this card is: 1 at the front, 0 one step or more away
  const focus = useTransform(rotation, (r) => Math.max(0, 1 - Math.abs(angleOf(r, index)) / STEP));
  const shadow = useTransform(
    focus,
    (f) => `0 ${12 + 10 * f}px ${28 + 16 * f}px -14px rgba(15, 27, 53, ${(0.2 + 0.18 * f).toFixed(3)})`,
  );
  // Side cards are only dimmed (no tint, no saturation change); the centre card has no filter at
  // all, so its photo shows in true colour
  const filter = useTransform(focus, (f) => (f > 0.995 ? 'none' : `brightness(${(0.85 + 0.15 * f).toFixed(3)})`));
  const height = Math.round(width * CARD_RATIO);

  return (
    <motion.div
      style={{
        visibility,
        width,
        height,
        marginLeft: -width / 2,
        marginTop: -height / 2,
        transform: `rotateY(${-index * STEP}deg) translateZ(${-radius}px)`,
        transformStyle: 'preserve-3d',
      }}
      className="absolute left-1/2 top-1/2"
    >
      <motion.div
        style={{ boxShadow: shadow }}
        className="h-full w-full rounded-2xl [backface-visibility:hidden]"
      >
        <motion.button
          type="button"
          tabIndex={focusable ? 0 : -1}
          onClick={() => onOpen(photoIndex)}
          onMouseEnter={() => onHover(true)}
          onMouseLeave={() => onHover(false)}
          aria-label={`Open photo: ${photo.alt}`}
          style={{ filter }}
          className="group pointer-events-auto relative block h-full w-full overflow-hidden rounded-2xl bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent"
        >
          <Image
            src={photo.src}
            alt=""
            fill
            draggable={false}
            sizes="320px"
            className="pointer-events-none select-none object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

export default function GalleryPreview() {
  const reduceMotion = useHydratedReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.2 });
  const [open, setOpen] = useState<number | null>(null);
  const [stageWidth, setStageWidth] = useState(1200);
  const [front, setFront] = useState(0);
  const [frontSlot, setFrontSlot] = useState(0);
  const [paused, setPaused] = useState(false);

  // Ring rotation in degrees (front card = rotation / STEP); starts a quarter turn away and
  // swings in on first view
  const rotation = useMotionValue(-90);
  const introDone = useRef(false);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const dragEnded = useRef(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => setStageWidth(stage.offsetWidth));
    ro.observe(stage);
    setStageWidth(stage.offsetWidth);
    return () => ro.disconnect();
  }, []);

  // Card size follows the stage; the ring radius keeps a small gap between neighbours
  const cardWidth = Math.round(Math.min(Math.max(stageWidth * 0.19, 160), 290));
  const radius = Math.round((cardWidth * 1.14) / (2 * Math.sin((STEP / 2) * (Math.PI / 180))));
  // Camera distance: lower = deeper curve (was 2.4; 2.1 deepens it slightly)
  const perspective = radius * 2.1;

  useEffect(() => {
    if (!inView || introDone.current) return;
    introDone.current = true;
    if (reduceMotion) rotation.set(0);
    else animate(rotation, 0, { duration: 1.8, ease: EASE });
  }, [inView, reduceMotion, rotation]);

  useMotionValueEvent(rotation, 'change', (r) => {
    const i = mod(Math.round(r / STEP), COUNT);
    setFront((f) => (f === i ? f : i));
    const s = mod(Math.round(r / STEP), SLOTS);
    setFrontSlot((f) => (f === s ? f : s));
  });

  // Settling after a drag keeps the spring; arrow / keyboard / autoplay steps use a fixed timing
  const snapTo = (target: number) =>
    animate(rotation, target, reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 22 });
  const go = (dir: 1 | -1) =>
    animate(
      rotation,
      (Math.round(rotation.get() / STEP) + dir) * STEP,
      reduceMotion ? { duration: 0 } : { duration: STEP_S, ease: EASE },
    );

  // Keeps drifting while on screen; stops while the cursor is over a photo (or it has keyboard focus),
  // while dragging, while an arrow step or snap is running, in the lightbox and for reduced motion
  useAnimationFrame((_, delta) => {
    if (!introDone.current || reduceMotion || paused || !inView || open !== null) return;
    if (drag.current || rotation.isAnimating()) return;
    rotation.set(rotation.get() + (delta * STEP) / DRIFT_MS_PER_PHOTO);
  });

  const onPointerDown = (e: React.PointerEvent) => {
    rotation.stop();
    dragEnded.current = false;
    drag.current = { x: e.clientX, start: rotation.get(), moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6 && !d.moved) {
      d.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    // Dragging left brings the card on the right to the front
    if (d.moved) rotation.set(d.start - (dx / cardWidth) * STEP * 0.9);
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) {
      dragEnded.current = true;
      snapTo(Math.round(rotation.get() / STEP) * STEP);
    }
  };
  // A drag must not also count as a click on the card under the pointer
  const onClickCapture = (e: React.MouseEvent) => {
    if (dragEnded.current) {
      e.stopPropagation();
      e.preventDefault();
      dragEnded.current = false;
    }
  };

  const near = (i: number) => {
    const d = Math.abs(mod(i - frontSlot + SLOTS / 2, SLOTS) - SLOTS / 2);
    return d <= 1;
  };

  return (
    <>
      <section
        aria-labelledby="gallery-heading"
        className="relative overflow-hidden bg-white py-16 lg:py-20"
      >
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="text-center"
          >
            <span className="mb-4 inline-block rounded-full border border-accent/30 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent-deep">
              Life at Om Janahithaya
            </span>
            <h2
              id="gallery-heading"
              className="font-heading text-4xl font-black leading-[1.08] tracking-tight text-primary lg:text-5xl"
            >
              Moments That <span className="text-accent">Shape Us</span>
            </h2>
          </motion.div>
        </div>

        {/* The ring: viewer sits inside a cylinder of photos, so side cards curve towards you */}
        <div
          ref={stageRef}
          role="group"
          aria-roledescription="carousel"
          aria-label="School photo gallery"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') go(-1);
            if (e.key === 'ArrowRight') go(1);
          }}
          // Just tall enough for the scaled centre card plus 32px above and below, so with the 16px
          // margins the heading and the controls sit 48px from the cards. Not clipped: the large
          // outer cards keep their full 3D tilt and extend past it at the screen edges.
          style={{ height: Math.round(cardWidth * CARD_RATIO * 1.08) + 64, perspective }}
          className="relative z-10 mt-4 w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        >
          <motion.div
            style={{ z: radius, rotateY: rotation, transformStyle: 'preserve-3d' }}
            // The ring's own plane sits in front of the cards in 3D, so it must let the pointer through
            // to them (hover pause and click-to-open); drags still reach the stage around it
            className="pointer-events-none absolute inset-0"
          >
            {Array.from({ length: SLOTS }, (_, i) => (
              <RingCard
                key={i}
                slot={i}
                rotation={rotation}
                radius={radius}
                width={cardWidth}
                focusable={near(i)}
                onOpen={setOpen}
                onHover={setPaused}
              />
            ))}
          </motion.div>
        </div>

        {/* Kept inside the space between the outer edge cards, so they never sit behind it */}
        <div className="relative z-20 mx-auto mt-4 flex max-w-7xl flex-col items-center gap-6 px-5 md:max-w-[min(56rem,74vw)] md:flex-row md:justify-between md:px-0">
          <p aria-live="polite" className="flex items-baseline gap-3 text-primary">
            <span className="font-heading text-sm font-bold tabular-nums text-accent-deep">
              {String(front + 1).padStart(2, '0')} / {String(COUNT).padStart(2, '0')}
            </span>
            <span className="font-heading text-xl font-bold">{PHOTOS[front].caption}</span>
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/15 text-primary transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/15 text-primary transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <Link
            href="/gallery"
            className="btn-primary"
          >
            View Full Gallery
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Lightbox images={PHOTOS} index={open} onClose={() => setOpen(null)} onIndexChange={setOpen} />
    </>
  );
}
