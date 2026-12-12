/**
 * Annual Day ("Samskriti Sambhrama", Shantha Kirana stage) photos, 2024–25.
 * Files: /public/images/gallery/annual-day/annual-day-NN.webp (converted from the school's photos).
 * Photo 12 is a near-duplicate of 11, so it isn't listed.
 */
export type SchoolPhoto = { src: string; alt: string };

const dir = '/images/gallery/annual-day';

export const ANNUAL_DAY: Record<string, SchoolPhoto> = {
  dance: { src: `${dir}/annual-day-01.webp`, alt: 'Students performing a folk dance in colourful costumes on the Annual Day stage' },
  families: { src: `${dir}/annual-day-02.webp`, alt: 'Parents and families seated in the audience at the Annual Day' },
  honour: { src: `${dir}/annual-day-03.webp`, alt: 'A guest being honoured with a memento on the Annual Day stage' },
  yakshaganaCrowd: { src: `${dir}/annual-day-04.webp`, alt: 'Yakshagana performers in full costume among the Annual Day audience' },
  entrance: { src: `${dir}/annual-day-05.webp`, alt: 'School management and guests at the entrance of the school block' },
  frontRows: { src: `${dir}/annual-day-06.webp`, alt: 'Guests and parents in the front rows at the open-air Annual Day venue' },
  address: { src: `${dir}/annual-day-07.webp`, alt: 'A guest addressing the gathering on the Annual Day stage' },
  venue: { src: `${dir}/annual-day-08.webp`, alt: 'Teachers and guests at the Annual Day venue on the school grounds' },
  procession: { src: `${dir}/annual-day-09.webp`, alt: 'Students in traditional sarees leading a welcome procession with a drummer' },
  audience: { src: `${dir}/annual-day-10.webp`, alt: 'A large audience of parents watching the Annual Day programme' },
  stage: { src: `${dir}/annual-day-11.webp`, alt: 'Guests seated on stage under the Samskriti Sambhrama banner' },
  speech: { src: `${dir}/annual-day-13.webp`, alt: 'A speaker addressing the Annual Day formal function' },
  lamp: { src: `${dir}/annual-day-14.webp`, alt: 'Guests lighting the ceremonial lamp to open the formal function' },
  yakshaganaWelcome: { src: `${dir}/annual-day-15.webp`, alt: 'Yakshagana characters and students in traditional dress welcoming guests' },
  dignitaries: { src: `${dir}/annual-day-16.webp`, alt: 'Guests and staff on stage at the Annual Day formal function' },
  staff: { src: `${dir}/annual-day-17.webp`, alt: 'Management, teachers and guests gathered around the ceremonial lamp' },
  drummers: { src: `${dir}/annual-day-18.webp`, alt: 'Students in traditional dress playing chende drums at the Annual Day' },
};

/** All Annual Day photos in event order, for the gallery page */
export const ANNUAL_DAY_ALL: SchoolPhoto[] = Object.values(ANNUAL_DAY);
