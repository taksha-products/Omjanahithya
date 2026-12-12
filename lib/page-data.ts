import { SCHOOL } from './constants';
import { IMAGES } from './images';
import { ANNUAL_DAY_ALL } from './annualDay';

export const CORE_VALUES = [
  { title: 'Integrity', description: 'Honesty and ethical behaviour in all we do', icon: 'shield' },
  { title: 'Excellence', description: 'Pursuing the highest standards in academics and character', icon: 'star' },
  { title: 'Respect', description: 'Valuing every student, parent, and staff member', icon: 'heart' },
  { title: 'Perseverance', description: 'Encouraging resilience and continuous improvement', icon: 'target' },
  { title: 'Innovation', description: 'Embracing modern teaching methods and technology', icon: 'lightbulb' },
  { title: 'Community', description: 'Building strong ties with families and Bantwal society', icon: 'users' },
];

export const INFRASTRUCTURE = [
  {
    title: 'Smart Classrooms',
    image: IMAGES.classroom,
    description: 'Technology-enabled classrooms for interactive learning',
  },
  {
    title: 'Science Lab',
    image: IMAGES.scienceLab,
    description: 'Well-equipped lab for hands-on science experiments',
  },
  {
    title: 'Computer Lab',
    image: IMAGES.computerLab,
    description: 'Modern computers with internet for digital literacy',
  },
  {
    title: 'Library',
    image: IMAGES.library,
    description: 'Extensive collection of books and reference materials',
  },
  {
    title: 'Playground',
    image: IMAGES.playground,
    description: 'Spacious outdoor area for sports and physical education',
  },
  {
    title: 'Canteen',
    image: IMAGES.canteen,
    description: 'Clean, hygienic canteen serving nutritious meals',
  },
];

export const AFFILIATIONS = [
  { name: 'Karnataka State Board', code: 'SSLC Affiliated' },
  { name: 'DISE Code', code: '29200101234' },
  { name: 'English Medium', code: 'Nursery to Class 10' },
  { name: 'Dakshina Kannada', code: 'Bantwal District' },
];

export const PRINCIPAL_MESSAGE_FULL = {
  name: 'Mrs. Lakshmi Rao',
  role: 'Principal',
  image: IMAGES.principal,
  message: [
    `Welcome to ${SCHOOL.name}. As Principal, it is my privilege to lead a school that has become a trusted name among parents seeking the best English medium school in Bantwal.`,
    'Our journey began with a simple belief: every child deserves quality education in a safe, nurturing environment. Today, we serve over 1,000 students from Arala, Bantwal, and surrounding areas with a Karnataka State Board curriculum delivered in English medium.',
    'Our dedicated faculty, modern infrastructure, and focus on holistic development ensure that students excel not only in SSLC board examinations but also in life skills, sports, and cultural activities. We invite you to visit our campus and experience the Om Janahithaya difference.',
  ],
};

export const ADMISSION_STEPS = [
  { step: 1, title: 'Download/Fill Form', desc: 'Collect the form from school office or fill the online enquiry form' },
  { step: 2, title: 'Submit Documents', desc: 'Submit required documents along with the application' },
  { step: 3, title: 'Interaction/Assessment', desc: 'Brief interaction for pre-primary; assessment for higher classes' },
  { step: 4, title: 'Fee Payment', desc: 'Complete fee payment as per school fee structure' },
  { step: 5, title: 'Confirmation', desc: 'Receive admission confirmation and welcome kit' },
];

export const ELIGIBILITY_CRITERIA = [
  { class: 'Nursery', minAge: '3 years', notes: 'As on 1st June' },
  { class: 'LKG', minAge: '4 years', notes: 'As on 1st June' },
  { class: 'UKG', minAge: '5 years', notes: 'As on 1st June' },
  { class: 'Class 1', minAge: '6 years', notes: 'Birth certificate required' },
  { class: 'Class 2-5', minAge: 'Age appropriate', notes: 'Previous class report card' },
  { class: 'Class 6-8', minAge: 'Age appropriate', notes: 'Transfer certificate if applicable' },
  { class: 'Class 9-10', minAge: 'Age appropriate', notes: 'SSLC preparation track' },
];

export const ADMISSION_DOCUMENTS = [
  'Birth Certificate (original + copy)',
  'Previous year Report Card (Class 1 and above)',
  'Transfer Certificate (if applicable)',
  'Aadhaar Card (student + parent)',
  'Passport size photographs (4 copies)',
  'Address Proof (Ration Card / Electricity Bill)',
  'Medical fitness certificate',
  'Caste certificate (if applicable)',
];

export const ADMISSION_FAQ = [
  {
    question: 'How to apply for school admission in Bantwal?',
    answer: `Visit Om Janahithaya English Medium School in Arala, Bantwal or fill the online enquiry form on our admissions page. Our team will guide you through the complete admission process for 2027-28.`,
  },
  {
    question: 'What is the age criteria for Nursery admission?',
    answer: 'Children should be 3 years old as on 1st June for Nursery admission. Similar age criteria apply for LKG, UKG, and other classes.',
  },
  {
    question: 'Is this an English medium school in Bantwal?',
    answer: 'Yes, Om Janahithaya is a full English medium school affiliated with Karnataka State Board, offering education from Nursery to Class 10 (SSLC).',
  },
  {
    question: 'What documents are required for admission?',
    answer: 'Birth certificate, previous report card, transfer certificate (if applicable), Aadhaar copies, photographs, and address proof are required.',
  },
  {
    question: 'When does the academic year start?',
    answer: 'The academic year typically begins in June. Admissions for 2027-28 open on 1 January 2027. Contact us for details.',
  },
  {
    question: 'Are there entrance tests for admission?',
    answer: 'Pre-primary admissions involve a brief parent-child interaction. Class 1 and above may have a simple assessment to understand the child\'s level.',
  },
  {
    question: 'What is the fee structure?',
    answer: 'Fees vary by class. Visit our Fee Structure page or contact the school office at ' + SCHOOL.phone + ' for the latest details.',
  },
  {
    question: 'Does the school provide transport?',
    answer: 'Optional transport is available on select routes in Bantwal and nearby areas. Enquire at the school office for route availability.',
  },
  {
    question: 'How can I track my admission application?',
    answer: 'After submitting your enquiry form, our admissions team will contact you within 2 working days with updates on your application status.',
  },
  {
    question: 'Why choose Om Janahithaya over other schools in Bantwal?',
    answer: 'We offer quality English medium education, experienced faculty, consistent SSLC results, affordable fees, and a safe campus in Arala, Bantwal.',
  },
];

// Only dates the school has confirmed. TODO: add the application deadline / interaction week when fixed.
export const IMPORTANT_DATES = [
  { date: '2027-01-01', label: 'Admissions 2027-28 Open', status: 'Nursery to Class 10' },
  { date: '2026-05-02', label: 'SSLC Results 2026', status: '100% pass · Completed' },
]

// ── Gallery page: real school photos only ────────────────────
export const GALLERY_FILTERS = ['All', 'Annual Day', 'Campus'] as const;
export type GalleryFilter = (typeof GALLERY_FILTERS)[number];

const CAMPUS_PHOTOS = [
  { src: '/images/school-front.jpg', alt: 'Om Janahithaya main block and courtyard in Arala, Bantwal' },
  { src: '/images/results/campus-aerial-main-block.jpg', alt: 'Aerial view of the main block surrounded by greenery' },
  { src: '/images/results/campus-hilltop-mist.jpg', alt: 'The hilltop campus with morning mist over the valley' },
  { src: '/images/results/campus-tall-block.jpg', alt: 'The four-storey classroom block beside the campus road' },
  { src: '/images/results/campus-wide-view.jpg', alt: 'Wide view of the campus buildings on the hill' },
  { src: '/images/results/campus-courtyard-aerial.jpg', alt: 'Aerial view of the campus courtyard and buildings' },
  { src: '/images/results/campus-front-angle.jpg', alt: 'The main block and courtyard seen from the side' },
  { src: '/images/results/campus-gate-results-banner.jpg', alt: 'School entrance gate with a banner congratulating SSLC distinction holders' },
  { src: '/images/results/distinction-holders-banner.jpg', alt: 'Banner showing photos of SSLC distinction holders' },
];

export const GALLERY_IMAGES_FULL: { src: string; alt: string; category: Exclude<GalleryFilter, 'All'> }[] = [
  ...ANNUAL_DAY_ALL.map((p) => ({ ...p, category: 'Annual Day' as const })),
  ...CAMPUS_PHOTOS.map((p) => ({ ...p, category: 'Campus' as const })),
];

export const ALL_FACULTY = [
  { name: 'Mrs. Lakshmi Rao', subject: 'Principal', qualification: 'M.Ed, B.Ed', yearsExperience: '20+ Years', department: 'Primary', image: IMAGES.principal },
  { name: 'Mr. Ravi Kumar', subject: 'English', qualification: 'M.A, B.Ed', yearsExperience: '18+ Years', department: 'Secondary', image: IMAGES.teacherMale },
  { name: 'Mrs. Sunita Shetty', subject: 'Primary Education', qualification: 'B.Ed, D.Ed', yearsExperience: '12+ Years', department: 'Primary', image: IMAGES.teacherFemale },
  { name: 'Mr. Suresh Bhat', subject: 'Science', qualification: 'M.Sc, B.Ed', yearsExperience: '15+ Years', department: 'Secondary', image: IMAGES.teacherMale2 },
  { name: 'Mrs. Meena Hegde', subject: 'English', qualification: 'M.A, B.Ed', yearsExperience: '10+ Years', department: 'Languages', image: IMAGES.teacherFemale },
  { name: 'Mr. Anand Poojary', subject: 'Mathematics', qualification: 'M.Sc, B.Ed', yearsExperience: '12+ Years', department: 'Secondary', image: IMAGES.teacherMale },
  { name: 'Mrs. Kavitha Gowda', subject: 'Kannada', qualification: 'M.A, B.Ed', yearsExperience: '8+ Years', department: 'Languages', image: IMAGES.teacherFemale },
  { name: 'Mr. Deepak Kumar', subject: 'Physical Education', qualification: 'B.P.Ed', yearsExperience: '7+ Years', department: 'Sports', image: IMAGES.teacherMale },
];

export const FACULTY_FILTERS = ['All', 'Primary', 'Secondary', 'Sports', 'Languages'];

export const SUBJECT_ACHIEVEMENTS = [
  { subject: 'Mathematics', score: 92 },
  { subject: 'Science', score: 90 },
  { subject: 'English', score: 88 },
  { subject: 'Social Science', score: 87 },
  { subject: 'Kannada', score: 85 },
];

export const AWARDS_MEDALS = [
  'District SSLC Top 10 — 2024',
  'State Science Olympiad Qualifiers',
  'Inter-School Sports Champions',
  'Cultural Fest First Prize — Bantwal',
  'District Essay Competition Winners',
];

export const UPCOMING_EVENTS = [
  { id: 'u1', title: 'Admission Open Day 2025', date: '2025-06-15', excerpt: 'Visit campus, meet faculty, and learn about school admission in Bantwal.' },
  { id: 'u2', title: 'Parent Orientation 2025-26', date: '2025-06-20', excerpt: 'Orientation for new parents and students joining Om Janahithaya.' },
];

export const PAST_NEWS = [
  // TODO: confirm the date the 2026 results were announced
  { id: 'p1', title: 'SSLC Results 2026 — 100% Pass Rate', date: '2026-05-02', excerpt: 'A 100% pass result for the SSLC 2026 batch, led by school topper Neha D S with 96.64%. Proud moment for Bantwal!' },
  { id: 'p2', title: 'Annual Sports Day 2025', date: '2025-01-15', excerpt: 'Students showcased exceptional talent at Annual Sports Day.' },
  { id: 'p3', title: 'Science Fair 2024', date: '2024-11-10', excerpt: 'Innovative science projects by students from Class 6 to 10.' },
  { id: 'p4', title: 'Independence Day Celebration', date: '2024-08-15', excerpt: 'Patriotic performances and flag ceremony at school campus.' },
];
