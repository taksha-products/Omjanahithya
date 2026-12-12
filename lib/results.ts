/**
 * SSLC board results, oldest → newest. Single source for the homepage Results timeline,
 * the /results page and anything that quotes a topper.
 *
 * `year` is the year the SSLC exam was written (March), i.e. the end of the academic year:
 * SSLC 2023 = academic year 2022–23. Pass rate is 100% every year (confirmed by the school).
 * The site shows results from 2023 onwards; the first batch (2021–22, topper Shravan, 96%)
 * is kept here for reference but not displayed.
 */
export type SslcResult = {
  year: number;
  academicYear: string;
  passRate: number;
  /** Number of students who passed — TODO: get from the school, hidden while null */
  students: number | null;
  topper: { name: string; score: string };
};

export const SSLC_FIRST_BATCH: SslcResult = {
  year: 2022,
  academicYear: '2021–22',
  passRate: 100,
  students: null,
  topper: { name: 'Shravan', score: '96%' },
};

export const SSLC_RESULTS: SslcResult[] = [
  { year: 2023, academicYear: '2022–23', passRate: 100, students: null, topper: { name: 'K Akshaya', score: '92%' } },
  { year: 2024, academicYear: '2023–24', passRate: 100, students: null, topper: { name: 'Jnanashree D Arala', score: '96.48%' } },
  { year: 2025, academicYear: '2024–25', passRate: 100, students: null, topper: { name: 'Dhrithi Melanta', score: '99.2%' } },
  { year: 2026, academicYear: '2025–26', passRate: 100, students: null, topper: { name: 'Neha D S', score: '96.64%' } },
];

/** First + last initial, for avatar circles where there's no photo ("Dhrithi Melanta" → "DM") */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}
