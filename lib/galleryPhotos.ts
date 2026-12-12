import { ANNUAL_DAY, type SchoolPhoto } from './annualDay';

/**
 * Photos for the Home page gallery carousel ("Life at Om Janahithaya"). All real school photos:
 * campus shots plus the 2024–25 Annual Day (see lib/annualDay.ts).
 *
 * To add a photo: put the file under /public/images/gallery/, then add an entry with its path,
 * `alt` (what the photo shows, for screen readers) and `caption` (shown under the carousel).
 * Any size or orientation works: cards crop to the centre.
 */
export type GalleryPhoto = {
  image: string;
  alt: string;
  caption: string;
};

const annualDay = (p: SchoolPhoto): GalleryPhoto => ({ image: p.src, alt: p.alt, caption: 'Annual Day' });

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    image: '/images/results/campus-courtyard-aerial.jpg',
    alt: 'Aerial view of the Om Janahithaya campus courtyard in Arala, Bantwal',
    caption: 'Campus',
  },
  annualDay(ANNUAL_DAY.dance),
  annualDay(ANNUAL_DAY.procession),
  {
    image: '/images/school-front.jpg',
    alt: 'Om Janahithaya English Medium School main block and courtyard',
    caption: 'Main Block',
  },
  annualDay(ANNUAL_DAY.yakshaganaWelcome),
  {
    image: '/images/results/distinction-holders-banner.jpg',
    alt: 'Banner celebrating the school’s SSLC distinction holders',
    caption: 'Results',
  },
  annualDay(ANNUAL_DAY.drummers),
  {
    image: '/images/results/campus-tall-block.jpg',
    alt: 'Four-storey classroom block at Om Janahithaya School',
    caption: 'Classroom Block',
  },
  annualDay(ANNUAL_DAY.yakshaganaCrowd),
  annualDay(ANNUAL_DAY.audience),
];
