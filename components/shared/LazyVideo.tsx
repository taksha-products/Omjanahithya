'use client';

import { useEffect, useRef, useState } from 'react';

interface LazyVideoProps {
  src: string;
  poster?: string;
  className?: string;
  /** How far before the viewport to start loading, e.g. "200px" */
  rootMargin?: string;
  'aria-label'?: string;
}

/**
 * Muted, looping background video that only downloads once it is near the viewport,
 * and pauses while off-screen. Shows the poster image until then.
 */
export default function LazyVideo({
  src,
  poster,
  className,
  rootMargin = '200px',
  'aria-label': ariaLabel,
}: LazyVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          if (video.currentSrc) video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [rootMargin]);

  // Once the <source> is rendered, tell the browser to pick it up and start playing
  useEffect(() => {
    const video = ref.current;
    if (!shouldLoad || !video) return;
    video.load();
    video.play().catch(() => {});
  }, [shouldLoad]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      autoPlay={shouldLoad}
      preload="none"
      poster={poster}
      className={className}
      aria-label={ariaLabel}
    >
      {shouldLoad && <source src={src} type="video/mp4" />}
    </video>
  );
}
