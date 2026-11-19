'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Trophy, Star, ArrowRight, Medal, GraduationCap, type LucideIcon } from 'lucide-react'

// ── Year-wise results, oldest → newest ───────────────────────
// `percentage`/`students` of null show a "Results to be added" state.
// TODO: fill in SSLC 2025 and 2026 figures from the school.
type YearResult = {
  year: string
  percentage: number | null
  students: number | null
  latest?: boolean
}

const YEARLY_RESULTS: YearResult[] = [
  { year: 'SSLC 2023', percentage: 97, students: 134 },
  { year: 'SSLC 2024', percentage: 98, students: 147 },
  { year: 'SSLC 2025', percentage: null, students: null },
  { year: 'SSLC 2026', percentage: null, students: null, latest: true },
]

// Overall figure for the intro, from the years that have results
const KNOWN = YEARLY_RESULTS.filter((r) => r.percentage !== null)
const KNOWN_RATES = KNOWN.map((r) => r.percentage as number)
const AVERAGE_RATE = KNOWN_RATES.length
  ? Math.round((KNOWN_RATES.reduce((a, b) => a + b, 0) / KNOWN_RATES.length) * 10) / 10
  : null
const KNOWN_SPAN = KNOWN.length
  ? `${KNOWN[0].year.slice(-4)}–${KNOWN[KNOWN.length - 1].year.slice(-4)}`
  : ''

// ── Photo groups between the slides ──────────────────────────
// One group opens the timeline, one sits between each pair of years, and one closes it
// (PHOTO_GROUPS[i] precedes year i). Each group is one large photo plus two smaller ones,
// one above and one below the line. Real photos are campus frames from the drone video;
// `src: null` is a placeholder — TODO: replace with real photos from each results year.
type Photo = { src: string | null; alt: string }
type PhotoGroup = { photos: [Photo, Photo, Photo] }

const PLACEHOLDER: Photo = { src: null, alt: 'Photo placeholder' }

const PHOTO_GROUPS: PhotoGroup[] = [
  {
    photos: [
      { src: '/images/school-front.jpg', alt: 'Front of the Om Janahithaya main block and courtyard' },
      { src: '/images/results/campus-hilltop-mist.jpg', alt: 'The hilltop campus in Arala with morning mist over the valley' },
      PLACEHOLDER,
    ],
  },
  {
    photos: [
      { src: '/images/results/campus-aerial-main-block.jpg', alt: 'Aerial view of the Om Janahithaya main block surrounded by greenery' },
      { src: '/images/results/campus-tall-block.jpg', alt: 'The four-storey school block beside the campus road' },
      PLACEHOLDER,
    ],
  },
  {
    photos: [
      { src: '/images/results/campus-wide-view.jpg', alt: 'Wide view of the campus buildings on the hill' },
      { src: '/images/results/campus-courtyard-aerial.jpg', alt: 'Aerial view of the campus courtyard and buildings' },
      PLACEHOLDER,
    ],
  },
  {
    photos: [
      { src: '/images/results/campus-front-angle.jpg', alt: 'The main block and courtyard seen from the side' },
      PLACEHOLDER,
      PLACEHOLDER,
    ],
  },
  {
    photos: [
      { src: '/images/results/campus-gate-results-banner.jpg', alt: 'School entrance gate with a banner congratulating SSLC distinction holders' },
      { src: '/images/results/distinction-holders-banner.jpg', alt: 'Close-up of the banner showing photos of SSLC distinction holders' },
      PLACEHOLDER,
    ],
  },
]

// ── Toppers — keep your EXACT names and percentages ──────────
// Replace Unsplash URLs with real student photos when available
const TOPPERS = [
  {
    name: 'Ananya Rao',
    percentage: '98%',
    year: 'Class of 2024',
    photo: 'https://images.unsplash.com/photo-1607346256330-dee7af15f7c5?w=400&q=80',
  },
  {
    name: 'Rohan Shetty',
    percentage: '97%',
    year: 'Class of 2024',
    photo: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=400&q=80',
  },
  {
    name: 'Priya Gowda',
    percentage: '96%',
    year: 'Class of 2024',
    photo: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&q=80',
  },
  {
    name: 'Karthik Bhat',
    percentage: '95%',
    year: 'Class of 2023',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80',
  },
]

// ── Achievement badges — keep your EXACT text ────────────────
const ACHIEVEMENTS = [
  { icon: Trophy, label: 'Academic Excellence' },
  { icon: Medal,  label: 'State Rank Holder' },
  { icon: Trophy, label: 'District Top 10' },
  { icon: Star,   label: 'Sports Champions' },
  { icon: Star,   label: 'Cultural Excellence' },
]

const SLIDE_COUNT = YEARLY_RESULTS.length + 2
const EASE = [0.22, 1, 0.36, 1] as const

// pinned: scroll drives a horizontal track (md+). swipe: native carousel (phones).
// stack: plain vertical list (reduced motion, and the no-JS first render).
type Mode = 'pinned' | 'swipe' | 'stack'
type Box = { left: number; width: number }

// ── Count-up number, runs once when its slide first becomes active ──
function CountUp({ value, active, instant }: { value: number; active: boolean; instant: boolean }) {
  const mv = useMotionValue(instant ? value : 0)
  const rounded = useTransform(mv, (v) => Math.round(v))

  useEffect(() => {
    if (instant) mv.set(value)
    else if (active && mv.get() === 0) animate(mv, value, { duration: 1.2, ease: EASE })
  }, [active, instant, mv, value])

  return <motion.span>{rounded}</motion.span>
}

// ── Pass-rate bar, scaleX only so it stays on the compositor ──
function ProgressBar({ percentage, active, instant }: { percentage: number; active: boolean; instant: boolean }) {
  const target = percentage / 100
  return (
    <div className="relative h-[3px] max-w-xs overflow-hidden rounded-full bg-white/10">
      <motion.div
        className="absolute inset-0 origin-left rounded-full bg-accent"
        initial={{ scaleX: instant ? target : 0 }}
        animate={{ scaleX: instant || active ? target : 0 }}
        transition={{ duration: instant ? 0 : 1.2, ease: EASE }}
      />
    </div>
  )
}

// ── Exit fade: full brightness in the centre and on the right; fades only as an item's
// right edge travels through the left 40% of the screen on its way out. ──
const EXIT_ZONE = 0.4

function useExitFade(x: MotionValue<number>, rightEdge: number | undefined, viewportWidth: number) {
  // 1 while on screen, falling to 0 as the right edge reaches the left edge of the screen
  return useTransform(x, (v) => {
    if (rightEdge === undefined || !viewportWidth) return 1
    return Math.min(Math.max((rightEdge + v) / (viewportWidth * EXIT_ZONE), 0), 1)
  })
}

// Text fades with opacity. Anything over the line (marker disc, photos) must stay opaque,
// or the line shows through it.
const FadeContext = createContext<MotionValue<number> | null>(null)

// ── Timeline marker that sits on the line ──
function Node({ icon: Icon, className = '' }: { icon: LucideIcon; className?: string }) {
  const fade = useContext(FadeContext)
  return (
    <span
      aria-hidden="true"
      className={`z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#121A2C] ${className}`}
    >
      <motion.span style={fade ? { opacity: fade } : undefined}>
        <Icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
      </motion.span>
    </span>
  )
}

// The thin timeline rule
const LINE = 'h-px bg-white/20'

/**
 * Marker-on-the-line layout shared by every text slide.
 * Pinned: the track draws one continuous line through the vertical centre; `above` sits
 * over it, the marker on it, and `below` hangs under it. `centre` puts the marker in the
 * middle with `above` centred over it (years); otherwise everything starts from the left.
 * Flow (swipe/stack): the same pieces in normal document flow, each with its own line.
 */
function Rail({
  mode,
  icon,
  above,
  below,
  centre = false,
}: {
  mode: Mode
  icon: LucideIcon
  above?: ReactNode
  below: ReactNode
  centre?: boolean
}) {
  const fade = useContext(FadeContext)
  if (mode === 'pinned') {
    const fadeStyle = fade ? { opacity: fade } : undefined
    return (
      <div className="relative h-full">
        {above && (
          <motion.div
            style={fadeStyle}
            className={`absolute bottom-[calc(50%+2.5rem)] ${
              centre ? 'inset-x-0 flex justify-center' : 'inset-x-0 pl-[12%]'
            }`}
          >
            {above}
          </motion.div>
        )}
        <Node
          icon={icon}
          className={`absolute top-1/2 -translate-y-1/2 ${centre ? 'left-1/2 -translate-x-1/2' : 'left-[12%]'}`}
        />
        <motion.div
          style={fadeStyle}
          className={`absolute top-[calc(50%+3.25rem)] pr-6 ${
            centre ? 'left-[calc(50%-1.5rem)] right-0' : 'inset-x-0 pl-[12%]'
          }`}
        >
          {below}
        </motion.div>
      </div>
    )
  }
  return (
    <div>
      {/* Fixed height on phones so the line sits at the same height on every slide */}
      {above && (
        <div className={`mb-6 ${mode === 'swipe' ? 'flex h-44 flex-col justify-end' : ''}`}>{above}</div>
      )}
      <div className="relative mb-6 flex items-center">
        <div aria-hidden="true" className={`absolute top-1/2 ${LINE} ${mode === 'swipe' ? '-inset-x-4' : 'inset-x-0'}`} />
        <Node icon={icon} className="relative" />
      </div>
      {below}
    </div>
  )
}

// 1 when an item sits in the middle of the screen, falling to 0 an item-width away
function useCentreFocus(x: MotionValue<number>, box: Box | undefined, viewportWidth: number) {
  const focus = useTransform(x, (v) => {
    if (!box || !viewportWidth) return 1
    const centre = box.left + box.width / 2 + v
    return 1 - Math.min(Math.abs(centre - viewportWidth / 2) / box.width, 1)
  })
  return {
    scale: useTransform(focus, [0, 1], [0.95, 1]),
  }
}

// ── Slide shell: a11y semantics and the centre-focus scale ──
function Slide({
  index,
  label,
  mode,
  pinnedWidth,
  x,
  box,
  viewportWidth,
  onFocusSlide,
  children,
}: {
  index: number
  label: string
  mode: Mode
  pinnedWidth: string
  x: MotionValue<number>
  box?: Box
  viewportWidth: number
  onFocusSlide: (index: number) => void
  children: ReactNode
}) {
  const { scale } = useCentreFocus(x, box, viewportWidth)
  const exit = useExitFade(x, box ? box.left + box.width : undefined, viewportWidth)
  const fade = useTransform(exit, [0, 1], [0.3, 1])

  const frame =
    mode === 'pinned'
      ? `h-full shrink-0 ${pinnedWidth}`
      : mode === 'swipe'
        ? 'w-[88vw] shrink-0 snap-center px-4 py-2'
        : 'w-full py-12 first:pt-0 [&+&]:border-t [&+&]:border-white/10'

  return (
    <div
      data-item
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${SLIDE_COUNT}: ${label}`}
      tabIndex={mode === 'stack' ? undefined : 0}
      onFocus={() => onFocusSlide(index)}
      className={`outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${frame}`}
    >
      <motion.div style={mode === 'pinned' ? { scale } : undefined} className="h-full">
        <FadeContext.Provider value={mode === 'pinned' ? fade : null}>{children}</FadeContext.Provider>
      </motion.div>
    </div>
  )
}

function PanelImage({
  photo,
  className,
  sizes,
  x,
  rightEdge,
  viewportWidth,
}: {
  photo: Photo
  className: string
  sizes: string
  x: MotionValue<number>
  rightEdge?: number
  viewportWidth: number
}) {
  const exit = useExitFade(x, rightEdge, viewportWidth)
  const dim = useTransform(exit, [0, 1], [0.7, 0])

  return (
    <div className={`absolute overflow-hidden rounded-sm bg-[#0E1626] ${className}`}>
      {photo.src ? (
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <div
          role="img"
          aria-label={photo.alt}
          className="flex h-full w-full items-center justify-center border border-dashed border-white/25 text-xs font-semibold uppercase tracking-[0.2em] text-white/40"
        >
          Photo
        </div>
      )}
      <motion.div aria-hidden="true" style={{ opacity: dim }} className="absolute inset-0 bg-[#080E1A]" />
    </div>
  )
}

// Each photo's right edge as a fraction of the panel width (for its exit fade)
const PANEL_RIGHT_EDGE = { left: [0.5, 0.91, 0.96], right: [0.96, 0.45, 0.4] }

// Tailwind needs whole class names, so both sides are spelled out
const PANEL_LAYOUT = {
  left: ['left-[4%] top-[8%] h-[84%] w-[46%]', 'left-[55%] top-[8%] h-[39%] w-[36%]', 'left-[60%] top-[53%] h-[39%] w-[36%]'],
  right: ['right-[4%] top-[8%] h-[84%] w-[46%]', 'right-[55%] top-[8%] h-[39%] w-[36%]', 'right-[60%] top-[53%] h-[39%] w-[36%]'],
}

// ── Photo group between slides (pinned only). Every photo is opaque, so the line
// passes behind it and shows only in the gaps. Odd groups are mirrored for rhythm. ──
function PhotoPanel({
  group,
  mirror,
  x,
  box,
  viewportWidth,
}: {
  group: PhotoGroup
  mirror: boolean
  x: MotionValue<number>
  box?: Box
  viewportWidth: number
}) {
  const { scale } = useCentreFocus(x, box, viewportWidth)
  const layout = mirror ? PANEL_LAYOUT.right : PANEL_LAYOUT.left
  const edges = mirror ? PANEL_RIGHT_EDGE.right : PANEL_RIGHT_EDGE.left

  return (
    <div data-item className="relative h-full w-[66vw] shrink-0">
      <motion.div style={{ scale }} className="relative h-full">
        {group.photos.map((photo, i) => (
          <PanelImage
            key={i}
            photo={photo}
            sizes={i === 0 ? '31vw' : '24vw'}
            className={layout[i]}
            x={x}
            rightEdge={box ? box.left + box.width * edges[i] : undefined}
            viewportWidth={viewportWidth}
          />
        ))}
      </motion.div>
    </div>
  )
}

export function ResultsSection() {
  const reduceMotion = useReducedMotion()
  const [mode, setMode] = useState<Mode>('stack')
  const [active, setActive] = useState(0)
  // Furthest item reached, so count-ups and bars play once and stay filled
  const [reached, setReached] = useState(0)
  useEffect(() => setReached((r) => Math.max(r, active)), [active])

  const wrapperRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const swipeRef = useRef<HTMLDivElement>(null)

  const [wrapperH, setWrapperH] = useState<number | null>(null)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [boxes, setBoxes] = useState<Box[]>([])
  const metrics = useRef({ navH: 0, distance: 0, boxes: [] as Box[], viewportWidth: 0 })

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const update = () => setMode(reduceMotion ? 'stack' : mq.matches ? 'pinned' : 'swipe')
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reduceMotion])

  // Measure the track so the last item stops flush instead of overshooting
  useEffect(() => {
    if (mode !== 'pinned') return
    const track = trackRef.current
    const viewport = viewportRef.current
    if (!track || !viewport) return

    const measure = () => {
      const nav = (document.querySelector('header.sticky') as HTMLElement | null)?.offsetHeight ?? 0
      const vw = viewport.clientWidth
      const dist = Math.max(track.offsetWidth - vw, 0)
      const itemBoxes = Array.from(track.querySelectorAll<HTMLElement>(':scope > [data-item]')).map((node) => ({
        left: node.offsetLeft,
        width: node.offsetWidth,
      }))
      metrics.current = { navH: nav, distance: dist, boxes: itemBoxes, viewportWidth: vw }
      setViewportWidth(vw)
      setBoxes(itemBoxes)
      // One pixel of vertical scroll per pixel of horizontal travel
      setWrapperH(dist + window.innerHeight)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    ro.observe(viewport)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [mode])

  // Progress through the pinned range, measured from the (non-sticky) wrapper
  const { scrollY } = useScroll()
  const progress = useTransform(scrollY, () => {
    const wrapper = wrapperRef.current
    const { distance: dist } = metrics.current
    if (!wrapper || !dist) return 0
    return Math.min(Math.max(-wrapper.getBoundingClientRect().top / dist, 0), 1)
  })
  const rawX = useTransform(progress, (p) => -p * metrics.current.distance)
  const x = useSpring(rawX, { stiffness: 120, damping: 30 })

  // Hide the sticky navbar while the timeline is on screen so it gets the full viewport
  const navHidden = useRef(false)
  const setNavHidden = useCallback((hide: boolean) => {
    if (navHidden.current === hide) return
    navHidden.current = hide
    document.documentElement.toggleAttribute('data-nav-hidden', hide)
  }, [])
  useMotionValueEvent(scrollY, 'change', () => {
    const wrapper = wrapperRef.current
    if (mode !== 'pinned' || !wrapper) return setNavHidden(false)
    const rect = wrapper.getBoundingClientRect()
    // From the moment the section reaches the navbar until its end leaves the screen
    setNavHidden(rect.top <= metrics.current.navH && rect.bottom > window.innerHeight * 0.5)
  })
  useEffect(() => {
    if (mode !== 'pinned') setNavHidden(false)
    return () => setNavHidden(false)
  }, [mode, setNavHidden])

  // Active item = the one nearest the centre of the screen
  useMotionValueEvent(x, 'change', (v) => {
    if (mode !== 'pinned') return
    const { boxes: b, viewportWidth: vw } = metrics.current
    if (!b.length) return
    let nearest = 0
    let best = Infinity
    b.forEach((box, i) => {
      const d = Math.abs(box.left + box.width / 2 + v - vw / 2)
      if (d < best) {
        best = d
        nearest = i
      }
    })
    setActive(nearest)
  })

  const onSwipeScroll = () => {
    const el = swipeRef.current
    if (!el) return
    const slide = el.children[0] as HTMLElement | undefined
    if (!slide) return
    setActive(Math.round(el.scrollLeft / slide.offsetWidth))
  }

  // Pinned track order: intro, photos, year, photos, year … photos, final.
  // Slide i (0 = intro) therefore sits at item 0 for the intro and 2i otherwise.
  const itemOfSlide = (i: number) => (i === 0 ? 0 : 2 * i)

  const goToSlide = useCallback(
    (index: number) => {
      if (mode === 'swipe') {
        const slide = swipeRef.current?.children[index] as HTMLElement | undefined
        slide?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' })
        return
      }
      if (mode !== 'pinned') return
      // Keyboard focus: scroll the page to where this slide sits in the centre
      const wrapper = wrapperRef.current
      const { distance: dist, boxes: b, viewportWidth: vw } = metrics.current
      const box = b[index === 0 ? 0 : 2 * index]
      if (!wrapper || !box || !dist) return
      const p = Math.min(Math.max((box.left + box.width / 2 - vw / 2) / dist, 0), 1)
      const wrapperTop = wrapper.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: wrapperTop + p * dist })
    },
    [mode, reduceMotion]
  )

  const pinned = mode === 'pinned'
  const instant = mode === 'stack'
  // Pinned tracks items (photo groups included); swipe tracks slides
  const isActive = (slide: number) => instant || reached >= (pinned ? itemOfSlide(slide) : slide)

  const slides: { label: string; pinnedWidth: string; content: ReactNode }[] = [
    {
      label: 'Academic results overview',
      pinnedWidth: 'w-[64vw]',
      content: (
        <Rail
          mode={mode}
          icon={Trophy}
          above={
            <div className="max-w-4xl pr-6">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent">Academic Results</p>
              <h2 className="font-heading text-4xl font-black leading-[1.08] tracking-tight text-white md:text-5xl lg:text-6xl">
                Academic Excellence <span className="whitespace-nowrap text-accent">Since 2019</span>
              </h2>
            </div>
          }
          below={
            <div className="max-w-2xl">
              <p className="text-base leading-relaxed text-slate-400 lg:text-lg">
                Year-on-year board results and student achievements that make Om Janahithaya
                a trusted name in Bantwal.
              </p>
              {AVERAGE_RATE !== null && (
                <>
                  <p className="mt-6 font-heading text-3xl font-black tracking-tight text-white lg:text-4xl">
                    <span className="text-accent">{AVERAGE_RATE}%</span> average
                  </p>
                  <p className="mt-1 text-sm text-slate-400">SSLC pass rate, {KNOWN_SPAN}</p>
                </>
              )}
              {mode !== 'stack' && (
                <p className="mt-8 text-sm font-semibold text-white/50">
                  {pinned ? 'Scroll to explore' : 'Swipe to explore'}{' '}
                  <span aria-hidden="true" className="text-accent">→</span>
                </p>
              )}
            </div>
          }
        />
      ),
    },
    ...YEARLY_RESULTS.map((r, i) => {
      const slideIndex = i + 1
      const yearNum = r.year.slice(-4)
      // Show only that year's top scorer
      const toppers = TOPPERS.filter((t) => t.year.endsWith(yearNum)).slice(0, 1)

      const year = (
        <div className={pinned ? 'text-center' : ''}>
          {r.latest && (
            <span className="mb-3 inline-block rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              Latest
            </span>
          )}
          <h3 className="font-heading text-[5rem] font-black leading-[0.85] tracking-[-0.04em] text-white sm:text-[6.5rem] md:text-[7rem] lg:text-[8.5rem] xl:text-[10rem]">
            <span className="sr-only">SSLC </span>
            {yearNum}
          </h3>
        </div>
      )

      const details = (
        <div className="max-w-md">
          {r.percentage !== null ? (
            <>
              <p className="font-heading text-3xl font-black leading-tight tracking-tight text-white lg:text-[2.5rem]">
                <span className="text-accent">
                  <CountUp value={r.percentage} active={isActive(slideIndex)} instant={instant} />%
                </span>{' '}
                pass rate
              </p>
              {r.students !== null && (
                <p className="mb-4 mt-2 text-base text-slate-400">{r.students} students passed</p>
              )}
              <ProgressBar percentage={r.percentage} active={isActive(slideIndex)} instant={instant} />
            </>
          ) : (
            <>
              <p className="font-heading text-3xl font-black leading-tight tracking-tight text-white/40 lg:text-[2.5rem]">
                Results to be added
              </p>
              <p className="mt-2 text-base text-slate-500">Pass rate and student count coming soon</p>
            </>
          )}

          <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-[0.2em] text-white/40">Topper</p>
          {toppers.length ? (
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {toppers.map((t) => (
                <li key={t.name} className="flex items-center gap-3 py-2">
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={t.photo}
                      alt={`${t.name}, SSLC topper at Om Janahithaya School Bantwal`}
                      fill
                      sizes="28px"
                      className="object-cover object-top"
                    />
                  </div>
                  <span className="flex-1 text-sm font-semibold text-white">{t.name}</span>
                  <span className="text-sm font-bold text-accent">{t.percentage}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-y border-white/10 py-2 text-sm text-white/40">Topper details to be added</p>
          )}
        </div>
      )

      // Phones and the static stack show the photo group's main image with each year
      const groupPhoto = PHOTO_GROUPS[i].photos[0]

      return {
        label: `${r.year} results`,
        pinnedWidth: 'w-[44vw] min-w-[540px]',
        content: pinned ? (
          <Rail mode={mode} icon={GraduationCap} above={year} below={details} centre />
        ) : (
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
            <Rail mode={mode} icon={GraduationCap} above={year} below={details} />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm">
              <Image src={groupPhoto.src ?? ''} alt={groupPhoto.alt} fill sizes="(min-width: 1024px) 45vw, 88vw" className="object-cover" />
            </div>
          </div>
        ),
      }
    }),
    {
      label: 'Achievements',
      pinnedWidth: 'w-[80vw]',
      content: (
        <Rail
          mode={mode}
          icon={Medal}
          above={
            <p className="font-heading text-4xl font-black leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
              Achievements
            </p>
          }
          below={
            <div className="max-w-5xl">
              <ul className="grid grid-cols-1 border-y border-white/10 sm:grid-cols-2 lg:grid-cols-5">
                {ACHIEVEMENTS.map((a) => (
                  <li
                    key={a.label}
                    className="flex items-center gap-3 border-white/10 py-4 sm:pr-4 [&:not(:first-child)]:border-t sm:[&:not(:first-child)]:border-t-0 lg:flex-col lg:items-start lg:border-l lg:px-5 lg:py-6 lg:first:border-l-0 lg:first:pl-0"
                  >
                    <a.icon className="h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
                    <span className="text-xs font-bold uppercase tracking-widest text-white">{a.label}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/results"
                className="mt-8 inline-flex items-center gap-2 rounded-xl border-2 border-accent px-8 py-4 text-sm font-bold text-accent transition-all duration-200 hover:bg-accent hover:text-white"
              >
                View All Results (2019–2026)
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          }
        />
      ),
    },
  ]

  const renderSlide = (s: (typeof slides)[number], i: number, box?: Box) => (
    <Slide
      key={s.label}
      index={i}
      label={s.label}
      mode={mode}
      pinnedWidth={s.pinnedWidth}
      x={x}
      box={box}
      viewportWidth={viewportWidth}
      onFocusSlide={goToSlide}
    >
      {s.content}
    </Slide>
  )

  const sectionLabel = 'Academic results and achievements of Om Janahithaya English Medium School Bantwal'

  if (mode === 'pinned') {
    // Interleave: intro, group 0, year 1, group 1, … year N, group N-1, final
    const items: ReactNode[] = []
    slides.forEach((s, i) => {
      items.push(renderSlide(s, i, boxes[items.length]))
      if (i < PHOTO_GROUPS.length) {
        items.push(
          <PhotoPanel
            key={`photos-${i}`}
            group={PHOTO_GROUPS[i]}
            mirror={i % 2 === 1}
            x={x}
            box={boxes[items.length]}
            viewportWidth={viewportWidth}
          />
        )
      }
    })

    return (
      <section
        id="results"
        ref={wrapperRef}
        aria-label={sectionLabel}
        // overflow-clip (not hidden) so the sticky child still pins
        className="relative overflow-clip bg-[#080E1A]"
        style={{ height: wrapperH ?? `${(SLIDE_COUNT + PHOTO_GROUPS.length) * 100}vh` }}
      >
        <div
          ref={viewportRef}
          // Browsers scroll overflow-hidden boxes to reveal focused elements; keep the track in charge
          onScroll={(e) => (e.currentTarget.scrollLeft = 0)}
          className="sticky top-0 h-screen overflow-hidden"
        >
          {/* Side padding centres the intro at the start and the final slide at the end */}
          <motion.div ref={trackRef} style={{ x }} className="relative flex h-full w-max pl-[18vw] pr-[10vw]">
            {/* One unbroken line through every slide and photo group */}
            <div aria-hidden="true" className={`absolute inset-x-0 top-1/2 ${LINE}`} />
            {items}
          </motion.div>

          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/[0.06]">
            <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-accent" />
          </div>
        </div>
      </section>
    )
  }

  if (mode === 'swipe') {
    return (
      <section id="results" ref={wrapperRef} aria-label={sectionLabel} className="relative overflow-hidden bg-[#080E1A] py-16">
        <div
          ref={swipeRef}
          onScroll={onSwipeScroll}
          className="flex snap-x snap-mandatory overflow-x-auto px-[6vw] pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((s, i) => renderSlide(s, i))}
        </div>
        <div className="mt-8 flex justify-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => goToSlide(i)}
              aria-label={`Go to slide ${i + 1}: ${s.label}`}
              aria-current={active === i ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${active === i ? 'w-6 bg-accent' : 'w-2 bg-white/25'}`}
            />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section id="results" ref={wrapperRef} aria-label={sectionLabel} className="relative bg-[#080E1A] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">{slides.map((s, i) => renderSlide(s, i))}</div>
    </section>
  )
}

export default ResultsSection
