import Image from 'next/image';
import type { ReactNode } from 'react';
import { SCHOOL } from '@/lib/constants';

const FACTS: { label: string; value: string; ticker: ReactNode }[] = [
  // TODO: needs confirming with the school
  { label: 'Established', value: SCHOOL.established, ticker: <>Est<span className="-ml-[0.04em]">.</span> {SCHOOL.established}</> },
  { label: 'Curriculum', value: SCHOOL.board, ticker: SCHOOL.board },
  { label: 'Classes', value: 'Nursery to Class 10', ticker: 'Nursery → Class 10' },
  { label: 'Medium of instruction', value: 'English', ticker: 'English medium' },
  // TODO: needs confirming with the school
  { label: 'SSLC results', value: `${SCHOOL.passPct} pass rate`, ticker: `${SCHOOL.passPct} SSLC pass rate` },
];

// Round photos between ticker items. One per fact, so the repeating loop never puts the same
// photo next to itself; small 160px crops so the strip stays light. Real campus photos —
// TODO: swap in classroom / assembly / sports / lab / library shots when available.
const TICKER_PHOTOS = [
  { src: '/images/marquee/main-block.jpg', alt: 'Main block and courtyard of Om Janahithaya School' },
  { src: '/images/marquee/hilltop.jpg', alt: 'Om Janahithaya School campus on the hilltop at Arala' },
  { src: '/images/marquee/gate.jpg', alt: 'Entrance gate of Om Janahithaya English Medium School' },
  { src: '/images/marquee/tall-block.jpg', alt: 'Four-storey classroom block at Om Janahithaya School' },
  { src: '/images/marquee/aerial.jpg', alt: 'Aerial view of the Om Janahithaya School campus' },
];

/** Scrolling strip of school facts with round campus photos between them. */
export default function FactsMarquee({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <dl className="sr-only">
        {FACTS.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      {/* Moving ticker; reduced-motion visitors get the static row below instead */}
      <div
        aria-hidden="true"
        className="group overflow-hidden border-y border-slate-200 py-2.5 sm:py-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] motion-reduce:hidden lg:py-4"
      >
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {FACTS.map((fact, i) => (
                <li key={fact.label} className="flex items-center">
                  <span
                    // Kept well under the section headings
                    className={`whitespace-nowrap font-heading text-[1.0625rem] font-black tracking-tight sm:text-lg md:text-2xl lg:text-[2.125rem] ${
                      i % 2 ? 'text-accent' : 'text-primary'
                    }`}
                  >
                    {fact.ticker}
                  </span>
                  <span className="relative mx-4 h-[30px] w-[30px] shrink-0 overflow-hidden rounded-full bg-slate-100 md:h-9 md:w-9 lg:mx-8 lg:h-[42px] lg:w-[42px]">
                    <Image
                      src={TICKER_PHOTOS[i % TICKER_PHOTOS.length].src}
                      alt={TICKER_PHOTOS[i % TICKER_PHOTOS.length].alt}
                      fill
                      sizes="42px"
                      className="object-cover"
                    />
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <ul
        aria-hidden="true"
        className="mx-auto hidden max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 border-y border-slate-200 px-5 py-5 font-heading text-xl font-black tracking-tight text-primary motion-reduce:flex lg:px-8"
      >
        {FACTS.map((fact, i) => (
          <li key={fact.label} className="flex items-center gap-5">
            {/* Wrapped so the flex gap doesn't split "Est. 1998" into pieces */}
            <span className="whitespace-nowrap">{fact.ticker}</span>
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-slate-100">
              <Image
                src={TICKER_PHOTOS[i % TICKER_PHOTOS.length].src}
                alt={TICKER_PHOTOS[i % TICKER_PHOTOS.length].alt}
                fill
                sizes="32px"
                className="object-cover"
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
