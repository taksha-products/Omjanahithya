'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Lets the content scroll normally until its bottom edge reaches the bottom of the screen, then
 * holds it there (sticky), so the next section can slide up over it — the same effect as About
 * sliding over the hero, but for a section taller than the screen.
 *
 * The next section needs `relative` and a higher z-index (z-10) to cover it.
 */
export default function PinWhenScrolledPast({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // null until measured: stays a normal block until then, so it never pins too early
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setTop(Math.min(0, window.innerHeight - el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div ref={ref} style={top === null ? undefined : { top }} className={top === null ? 'relative z-0' : 'sticky z-0'}>
      {children}
    </div>
  );
}
