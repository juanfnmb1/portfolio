import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Entry } from '../content/portfolio'
import { usePrefersReducedMotion } from '../lib/hooks'
import './Constellation.css'

// ---------------------------------------------------------------------
// The five clickable stars joined by thin glowing lines.
//  • Each star + its label is one real <button>, so it works with a
//    mouse, a finger, the Tab key and screen readers. Arrow keys also
//    hop between stars.
//  • When you pick a new star, a little gold spark travels along the
//    lines from the old star to the new one, then the new star lights up.
//  • The stars themselves never move — only the sky behind twinkles.
// ---------------------------------------------------------------------

type Props = {
  entries: Entry[]
  selectedId: string
  onSelect: (id: string) => void
  isDesktop: boolean
  /** id of the panel/card that shows the selected star's details */
  controlsId: string
}

type Point = { x: number; y: number }

const TRAIL_DOTS = 14 // how many fading dots follow the spark
const LINE_GAP = 15 // lines stop this many pixels short of each star

export function Constellation({ entries, selectedId, onSelect, isDesktop, controlsId }: Props) {
  const wrapRef = useRef<HTMLElement>(null)
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const cometRef = useRef<SVGGElement>(null)
  const animRef = useRef(0)
  const reducedMotion = usePrefersReducedMotion()

  // Measure the drawing area so lines and the spark can use real pixels.
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // true while the spark is in flight (the gold glow waits for it to land)
  const [travelling, setTravelling] = useState(false)
  useEffect(() => () => cancelAnimationFrame(animRef.current), [])

  // Star positions: percent (from the content file) → pixels.
  const percent = entries.map((e) => (isDesktop ? e.position.desktop : e.position.mobile))
  const points: Point[] = percent.map((p) => ({ x: (p.x / 100) * size.w, y: (p.y / 100) * size.h }))

  // Sends the spark along the constellation from one star to another.
  const travel = (from: number, to: number) => {
    const comet = cometRef.current
    if (!comet) return
    cancelAnimationFrame(animRef.current)

    // The route passes through every star in between.
    const step = to > from ? 1 : -1
    const route: Point[] = []
    const routeIndex: number[] = []
    for (let i = from; i !== to + step; i += step) {
      route.push(points[i])
      routeIndex.push(i)
    }
    // Distance from the start to each stop on the route.
    const dist = [0]
    for (let i = 1; i < route.length; i++) {
      dist.push(dist[i - 1] + Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y))
    }
    const total = dist[dist.length - 1]
    const duration = Math.min(1100, 380 + total * 1.1)

    // Where is the spark after travelling `s` pixels?
    const pointAt = (s: number): Point => {
      s = Math.max(0, Math.min(total, s))
      let i = 1
      while (i < dist.length - 1 && dist[i] < s) i++
      const span = dist[i] - dist[i - 1] || 1
      const t = (s - dist[i - 1]) / span
      return {
        x: route[i - 1].x + (route[i].x - route[i - 1].x) * t,
        y: route[i - 1].y + (route[i].y - route[i - 1].y) * t,
      }
    }

    const dots = Array.from(comet.querySelectorAll('circle'))
    let passed = 1 // next in-between star to flash
    const start = performance.now()
    comet.style.opacity = '1'
    setTravelling(true)

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      // Ease in and out so it accelerates away and glides in.
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      const s = eased * total

      dots.forEach((dot, k) => {
        const pos = pointAt(s - k * 6)
        dot.setAttribute('cx', pos.x.toFixed(1))
        dot.setAttribute('cy', pos.y.toFixed(1))
      })

      // Stars the spark passes on the way give a quick flash.
      while (passed < route.length - 1 && s >= dist[passed]) {
        buttonRefs.current[routeIndex[passed]]
          ?.querySelector('.star__point')
          ?.animate(
            [
              { transform: 'scale(1.7)', filter: 'brightness(2.2)' },
              { transform: 'scale(1)', filter: 'brightness(1)' },
            ],
            { duration: 520, easing: 'ease-out' },
          )
        passed++
      }

      if (p < 1) {
        animRef.current = requestAnimationFrame(tick)
      } else {
        comet.style.opacity = '0'
        setTravelling(false) // the destination star now lights up gold
      }
    }
    animRef.current = requestAnimationFrame(tick)
  }

  const select = (index: number) => {
    const current = entries.findIndex((e) => e.id === selectedId)
    if (index === current) return
    onSelect(entries[index].id)
    if (!reducedMotion && size.w > 0) travel(current, index)
  }

  // Arrow keys: move to the previous / next star and select it.
  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const current = entries.findIndex((e) => e.id === selectedId)
    let next = -1
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % entries.length
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (current - 1 + entries.length) % entries.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = entries.length - 1
    if (next === -1) return
    event.preventDefault()
    select(next)
    buttonRefs.current[next]?.focus()
  }

  // One line per pair of neighbouring stars, stopping short of each star.
  const segments = points.slice(0, -1).map((a, i) => {
    const b = points[i + 1]
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const ux = (b.x - a.x) / len
    const uy = (b.y - a.y) / len
    return {
      x1: a.x + ux * LINE_GAP,
      y1: a.y + uy * LINE_GAP,
      x2: b.x - ux * LINE_GAP,
      y2: b.y - uy * LINE_GAP,
    }
  })

  return (
    <nav ref={wrapRef} className="constellation" aria-label="Career constellation">
      {size.w > 0 && (
        <svg className="constellation__lines" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
          {segments.map((s, i) => (
            // Each line is drawn twice: a soft wide glow under a crisp thin line.
            // --i staggers the "draw on" animation at page load.
            <g key={i} style={{ '--i': i } as CSSProperties}>
              <line className="constellation__glow" pathLength={1} {...s} />
              <line className="constellation__line" pathLength={1} {...s} />
            </g>
          ))}

          {/* The travelling spark: a bright head followed by fading dots. */}
          <g ref={cometRef} className="constellation__comet" style={{ opacity: 0 }}>
            {Array.from({ length: TRAIL_DOTS }, (_, k) => (
              <circle
                key={k}
                r={k === 0 ? 3.2 : Math.max(0.6, 2.6 - k * 0.16)}
                opacity={k === 0 ? 1 : 0.75 * (1 - k / TRAIL_DOTS)}
              />
            ))}
          </g>
        </svg>
      )}

      <ul className="constellation__stars" onKeyDown={handleKeyDown}>
        {entries.map((entry, i) => {
          const selected = entry.id === selectedId
          // The gold glow only shows once the spark has arrived.
          const lit = selected && !travelling
          // Place the star at its x/y spot (in percent of the drawing area).
          const style = { '--x': `${percent[i].x}%`, '--y': `${percent[i].y}%`, '--i': i } as CSSProperties
          return (
            <li key={entry.id} className="constellation__item" style={style}>
              <button
                ref={(el) => {
                  buttonRefs.current[i] = el
                }}
                type="button"
                className={`star${lit ? ' star--selected' : ''}`}
                aria-current={selected ? 'true' : undefined}
                aria-controls={controlsId}
                onClick={() => select(i)}
              >
                <span className="star__point" aria-hidden="true">
                  <StarGlyph />
                </span>
                <span className="star__label">
                  {entry.starLabel.map((line) => (
                    <span key={line} className="star__label-line">
                      {line}
                    </span>
                  ))}
                  {/* Screen readers hear the full name, e.g. "LPT Realty". */}
                  <span className="visually-hidden">: {entry.title}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// One star: long thin sparkle rays, shorter diagonal rays, a bright core,
// and a dashed "orbit" ring that appears (and slowly spins) when selected.
function StarGlyph() {
  const rays = 'M0 -17 L1.15 -1.15 L17 0 L1.15 1.15 L0 17 L-1.15 1.15 L-17 0 L-1.15 -1.15 Z'
  return (
    <svg className="star__svg" viewBox="-20 -20 40 40" width="40" height="40" focusable="false">
      <circle className="star__ring" r="14.5" />
      <path className="star__rays star__rays--diagonal" d={rays} transform="rotate(45) scale(0.42)" />
      <path className="star__rays" d={rays} />
      <circle className="star__core" r="2.5" />
    </svg>
  )
}
