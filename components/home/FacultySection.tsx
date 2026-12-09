'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Award, GraduationCap } from 'lucide-react';
import { SCHOOL } from '@/lib/constants';
import { useHydratedReducedMotion } from '@/lib/useHydratedReducedMotion';

// TODO: placeholder names and stock photos — replace with the real staff list and portraits
const FACULTY = [
  {
    name: 'Mrs. Lakshmi Rao',
    role: 'School Administration',
    subject: 'Principal',
    qualification: 'M.Ed, B.Ed',
    experience: '20+ Years',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80',
  },
  {
    name: 'Mr. Ravi Kumar',
    role: 'English Language & Literature',
    subject: 'English',
    qualification: 'M.A, B.Ed',
    experience: '18+ Years',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&q=80',
  },
  {
    name: 'Mrs. Sunita Shetty',
    role: 'Primary Classes',
    subject: 'Primary',
    qualification: 'B.Ed, D.Ed',
    experience: '12+ Years',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&q=80',
  },
  {
    name: 'Mr. Suresh Bhat',
    role: 'Physics & Chemistry',
    subject: 'Science',
    qualification: 'M.Sc, B.Ed',
    experience: '15+ Years',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE, delay: d },
  }),
};

type Member = (typeof FACULTY)[number];

function Details({ member, compact = false }: { member: Member; compact?: boolean }) {
  return (
    <>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
        {member.subject}
      </span>
      <h3
        className={`mt-3 font-heading font-black leading-tight tracking-tight text-white ${
          compact ? 'text-2xl' : 'text-3xl xl:text-4xl'
        }`}
      >
        {member.name}
      </h3>
      <p className="mt-1.5 text-sm text-white/80">{member.role}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-white/70">
        <span>{member.qualification}</span>
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
        <span className="inline-flex items-center gap-1">
          <Award className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          {member.experience}
        </span>
      </p>
    </>
  );
}

export default function FacultySection() {
  const reduceMotion = useHydratedReducedMotion();
  const [active, setActive] = useState(0);

  return (
    <section
      id="faculty"
      className="relative overflow-hidden bg-white py-20 lg:py-28"
      aria-label="Faculty at Om Janahithaya English Medium School"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-12 grid grid-cols-1 gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <motion.span
              variants={fadeUp}
              custom={0}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mb-4 inline-block rounded-full border border-accent/30 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent-deep"
            >
              Our Faculty
            </motion.span>
            <motion.h2
              variants={fadeUp}
              custom={0.08}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="font-heading text-4xl font-black leading-[1.08] tracking-tight text-primary lg:text-5xl"
            >
              Meet Our <span className="text-accent">Dedicated</span> Educators
            </motion.h2>
          </div>
          <motion.p
            variants={fadeUp}
            custom={0.14}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-base leading-relaxed text-slate-600 lg:col-span-4 lg:col-start-9"
          >
            Experienced teachers committed to every student&apos;s success.
          </motion.p>
        </div>

        {/* Desktop: portrait panels; the active one opens out, the rest fold to slim strips */}
        <ul className="hidden h-[32rem] gap-3 md:flex lg:h-[36rem] lg:gap-4">
          {FACULTY.map((member, i) => {
            const isActive = i === active;
            return (
              <motion.li
                key={member.name}
                onMouseEnter={() => setActive(i)}
                initial={reduceMotion ? false : { opacity: 0, y: 60, clipPath: 'inset(30% 0% 0% 0% round 28px)' }}
                whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, ease: EASE, delay: i * 0.1 }}
                style={{ flexGrow: isActive ? 3.2 : 1 }}
                className="group relative min-w-0 basis-0 overflow-hidden rounded-[28px] bg-slate-200 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              >
                <Image
                  src={member.photo}
                  alt={`${member.name}, ${member.role} at Om Janahithaya English Medium School Bantwal`}
                  fill
                  sizes="(min-width: 1280px) 640px, 50vw"
                  className={`object-cover object-top transition-transform duration-1000 ease-out ${
                    isActive ? 'scale-100' : 'scale-110 grayscale-[35%]'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent transition-opacity duration-500 ${
                    isActive ? 'opacity-90' : 'opacity-70'
                  }`}
                />

                {/* Whole panel is the control; keyboard users open panels with Tab / Enter */}
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  aria-expanded={isActive}
                  aria-label={`${member.name}, ${member.subject}`}
                  className="absolute inset-0 z-10 rounded-[28px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent"
                />

                {/* Folded: vertical name */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-4 transition-opacity duration-300 ${
                    isActive ? 'opacity-0' : 'opacity-100 delay-200'
                  }`}
                >
                  <span className="rotate-180 whitespace-nowrap font-heading text-lg font-bold text-white [writing-mode:vertical-rl]">
                    {member.name}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur">
                    {member.subject}
                  </span>
                </div>

                {/* Open: full details */}
                <div
                  className={`absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-6 p-7 transition-all duration-500 lg:p-9 ${
                    isActive
                      ? 'translate-y-0 opacity-100 delay-200'
                      : 'pointer-events-none translate-y-6 opacity-0'
                  }`}
                >
                  <div className="min-w-[16rem]">
                    <Details member={member} />
                  </div>
                  <Link
                    href="/faculty"
                    tabIndex={isActive ? 0 : -1}
                    aria-label={`View profile of ${member.name}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-primary transition-colors duration-200 hover:bg-accent hover:text-white"
                  >
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-6 font-heading text-sm font-bold tabular-nums text-white/80"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </motion.li>
            );
          })}
        </ul>

        {/* Phones: swipeable cards with everything visible */}
        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
          {FACULTY.map((member) => (
            <li
              key={member.name}
              className="relative aspect-[3/4] w-[80%] shrink-0 snap-center overflow-hidden rounded-3xl bg-slate-200"
            >
              <Image
                src={member.photo}
                alt={`${member.name}, ${member.role} at Om Janahithaya English Medium School Bantwal`}
                fill
                sizes="80vw"
                className="object-cover object-top"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-primary via-primary/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <Details member={member} compact />
              </div>
            </li>
          ))}
        </ul>

        <motion.div
          variants={fadeUp}
          custom={0.1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-primary/10 pt-8 sm:flex-row sm:items-center lg:mt-12"
        >
          <p className="flex items-center gap-2.5 text-sm text-slate-600">
            <GraduationCap className="h-5 w-5 text-accent" aria-hidden="true" />
            {SCHOOL.teacherCount} dedicated educators shaping futures in Bantwal &amp; Dakshina Kannada
          </p>
          <Link
            href="/faculty"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
          >
            View All Faculty
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
