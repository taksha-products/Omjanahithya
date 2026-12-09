/**
 * Photos for the Home page gallery carousel ("Life at Om Janahithaya").
 *
 * To replace a photo: put the file in /public/images/gallery/ (or anywhere under /public),
 * then change `image` to its path, e.g. '/images/gallery/sports-day.jpg', and update
 * `alt` (what the photo shows, for screen readers) and `caption` (shown under the carousel).
 * Any size or orientation works: cards crop to the centre.
 *
 * Entries marked `placeholder: true` (and a TODO comment) are stock photos that need replacing
 * with real school photos.
 */
export type GalleryPhoto = {
  image: string;
  alt: string;
  caption: string;
  placeholder?: true;
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    image: '/images/results/campus-courtyard-aerial.jpg',
    alt: 'Aerial view of the Om Janahithaya campus courtyard in Arala, Bantwal',
    caption: 'Campus',
  },
  {
    // TODO: replace with real school photo
    // Stock: Western classroom
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=80',
    alt: 'Students at their desks listening to a teacher at the whiteboard',
    caption: 'Classrooms',
    placeholder: true,
  },
  {
    // TODO: replace with real school photo
    // Stock: volleyball
    image: 'https://images.unsplash.com/photo-1547347298-4074fc3086f0?w=1200&q=80',
    alt: 'Volleyball players celebrating a point on an indoor court',
    caption: 'Sports',
    placeholder: true,
  },
  {
    image: '/images/school-front.jpg',
    alt: 'Om Janahithaya English Medium School main block and courtyard',
    caption: 'Main Block',
  },
  {
    // TODO: replace with real school photo
    // Stock: seminar audience
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
    alt: 'Audience seated in a darkened hall watching a programme on stage',
    caption: 'Annual Day',
    placeholder: true,
  },
  {
    image: '/images/results/distinction-holders-banner.jpg',
    alt: 'Banner celebrating the school’s SSLC distinction holders',
    caption: 'Results',
  },
  {
    // TODO: replace with real school photo
    // Stock: bookshelf
    image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=80',
    alt: 'Wooden library shelves filled with books',
    caption: 'Library',
    placeholder: true,
  },
  {
    image: '/images/results/campus-tall-block.jpg',
    alt: 'Four-storey classroom block at Om Janahithaya School',
    caption: 'Classroom Block',
  },
  {
    // TODO: replace with real school photo
    // Stock: heart model
    image: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1200&q=80',
    alt: 'Anatomical model of a human heart on a science exhibit table',
    caption: 'Science Fair',
    placeholder: true,
  },
  {
    // TODO: replace with real school photo
    // Stock: boy drawing (not a computer lab)
    image: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=1200&q=80',
    alt: 'Young students drawing and writing together at a classroom table',
    caption: 'Computer Lab',
    placeholder: true,
  },
];
