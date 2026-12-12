'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ZoomIn } from 'lucide-react';
import { GALLERY_FILTERS, GALLERY_IMAGES_FULL, type GalleryFilter } from '@/lib/page-data';
import Lightbox from '@/components/shared/Lightbox';
import PageCTA from '@/components/shared/PageCTA';

export default function GalleryPageClient() {
  const [filter, setFilter] = useState<GalleryFilter>('All');
  const [open, setOpen] = useState<number | null>(null);

  const filtered = filter === 'All' ? GALLERY_IMAGES_FULL : GALLERY_IMAGES_FULL.filter((img) => img.category === filter);
  const lightboxImages = filtered.map(({ src, alt, category }) => ({ src, alt, caption: category }));

  return (
    <>
      <div className="container-custom section-padding">
        <div className="mb-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter photos">
          {GALLERY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={filter === cat}
              onClick={() => {
                setFilter(cat);
                setOpen(null);
              }}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                filter === cat ? 'bg-primary text-white' : 'bg-surface text-text-main hover:bg-primary/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="columns-1 gap-4 sm:columns-2 md:columns-3">
          {filtered.map((image, index) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`Open photo: ${image.alt}`}
              className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl"
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={1128}
                height={752}
                sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-deep/0 transition-colors group-hover:bg-deep/40" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn className="h-10 w-10 text-white" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <Lightbox images={lightboxImages} index={open} onClose={() => setOpen(null)} onIndexChange={setOpen} />

      <PageCTA />
    </>
  );
}
