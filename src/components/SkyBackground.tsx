import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../lib/hooks'
import './SkyBackground.css'

// ---------------------------------------------------------------------
// The night sky behind everything, drawn on a canvas:
//   1. INTRO  — on load you "fly through space": stars streak past, slow
//               down, and the real sky fades in (skipped for reduced motion)
//   2. SKY    — a detailed Milky Way, thousands of stars, some twinkling,
//               and the occasional shooting star
//   3. DRIFT  — the whole sky glides very slowly, so the stars feel alive
// The whole thing is fixed behind the page and ignores the mouse.
// ---------------------------------------------------------------------

/** How long the fly-through intro lasts. Keep in sync with --intro in index.css. */
const INTRO_MS = 2000

/** The sky is painted this much bigger than the screen so it has room to drift. */
const SKY_OVERSIZE = 1.1

// ---------- Small math helpers ----------

// A "random" number generator that always gives the same sequence,
// so the sky looks the same every time instead of reshuffling on resize.
function seededRandom(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Rough bell-curve random number (most values near 0).
function gaussian(rand: () => number) {
  return (rand() + rand() + rand() - 1.5) / 1.5
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Smooth "cloudy" noise. This is what gives the Milky Way
// its natural, uneven shape.
function makeNoise(seed: number) {
  const rand = seededRandom(seed)
  const order = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const perm = new Uint8Array(512)
  for (let i = 0; i < 512; i++) perm[i] = order[i & 255]
  const vals = new Float32Array(256)
  for (let i = 0; i < 256; i++) vals[i] = rand()
  const at = (i: number, j: number) => vals[perm[perm[i & 255] + (j & 255)]]

  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const u = xf * xf * (3 - 2 * xf)
    const v = yf * yf * (3 - 2 * yf)
    const a = at(xi, yi)
    const b = at(xi + 1, yi)
    const c = at(xi, yi + 1)
    const d = at(xi + 1, yi + 1)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
}
type Noise = ReturnType<typeof makeNoise>

// Several layers of noise stacked: big soft shapes plus finer detail.
function layered(noise: Noise, x: number, y: number, layers: number) {
  let sum = 0
  let amp = 0.5
  let total = 0
  for (let i = 0; i < layers; i++) {
    sum += noise(x, y) * amp
    total += amp
    x *= 2.03
    y *= 2.03
    amp *= 0.5
  }
  return sum / total
}

// ---------- Where the Milky Way sits ----------
// It runs diagonally from bottom-left to top-right. Everything is measured
// in "screen heights" so it looks the same on wide and tall screens.

function bandGeometry(w: number, h: number) {
  const aspect = w / h
  const ax = 0.1 * aspect
  const ay = 1.05
  const bx = 0.95 * aspect
  const by = -0.05
  const len = Math.hypot(bx - ax, by - ay)
  // Narrower band on tall, thin phone screens.
  const width = 0.125 * Math.min(1, 0.55 + aspect * 0.4)
  return { aspect, ax, ay, ux: (bx - ax) / len, uy: (by - ay) / len, len, width }
}

// Paints the Milky Way: glowing clouds, a warm bright core, dark dust lanes.
// It's computed pixel by pixel on a small canvas, then stretched smoothly.
function paintMilkyWay(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const shrink = Math.max(2, Math.sqrt((w * h) / 170000))
  const mw = Math.ceil(w / shrink)
  const mh = Math.ceil(h / shrink)
  const small = document.createElement('canvas')
  small.width = mw
  small.height = mh
  const sctx = small.getContext('2d')!
  const img = sctx.createImageData(mw, mh)
  const data = img.data

  const g = bandGeometry(w, h)
  const n1 = makeNoise(11)
  const n2 = makeNoise(23)
  const n3 = makeNoise(37)

  for (let y = 0; y < mh; y++) {
    const py = (y + 0.5) / mh
    for (let x = 0; x < mw; x++) {
      const px = ((x + 0.5) / mw) * g.aspect
      // How far along the band this pixel is, and how far off to the side.
      const rx = px - g.ax
      const ry = py - g.ay
      const along = rx * g.ux + ry * g.uy
      const side = rx * -g.uy + ry * g.ux
      const t = along / g.len

      // The band wobbles and changes width along its length.
      const wobble = (layered(n1, along * 1.6, 3.1, 3) - 0.5) * 0.16
      const sigma = g.width * (0.8 + 0.6 * n1(along * 1.1 + 40, 9.2))
      const q = (side + wobble) / sigma
      const core = Math.exp(-q * q)

      const cloud = layered(n2, px * 3.0, py * 3.0, 5)
      const detail = layered(n3, px * 8.5, py * 8.5, 4)

      // Base glow + bright knots near the middle
      let glow = core * (0.3 + 1.0 * cloud) + core * core * detail * detail * 0.9

      // Dark dust lane snaking through the middle
      const laneOffset = (layered(n3, along * 2.4 + 11, 5.5, 3) - 0.5) * sigma * 1.2
      const lq = (side + wobble - sigma * 0.15 + laneOffset) / (sigma * 0.38)
      const lane = Math.exp(-lq * lq)
      // The lane is broken into uneven patches (big ones + small wisps)
      // so it doesn't look like a regular stripe.
      const patches = smoothstep(0.4, 0.62, layered(n2, px * 2.3 + 31, py * 2.3 + 17, 4))
      const wisps = smoothstep(0.45, 0.7, layered(n3, px * 6.5 + 5, py * 6.5 + 44, 4))
      glow *= 1 - 0.85 * lane * (0.12 + 0.6 * patches + 0.28 * wisps)
      // Thin dark filaments scattered through the rest of the band
      glow *= 1 - 0.38 * core * smoothstep(0.52, 0.72, layered(n1, px * 7 + 61, py * 7 + 3, 4))
      // Brighter toward the top-right, like the mockup
      glow *= 0.65 + 0.55 * clamp01(t)

      // Colors: blue-violet clouds, warm cream core, a touch of magenta
      const warm = clamp01(core * core * cloud * 1.3)
      const magenta = smoothstep(0.5, 0.75, layered(n1, px * 2.2 + 90, py * 2.2 + 13, 3)) * core * 0.45
      let r = 118 + (255 - 118) * warm
      let gr = 132 + (222 - 132) * warm
      let b = 225 + (196 - 225) * warm
      r += (200 - r) * magenta
      gr += (120 - gr) * magenta
      b += (205 - b) * magenta

      // A very faint blue haze everywhere so the sky isn't flat
      const haze = 0.05 * layered(n1, px * 1.3 + 70, py * 1.3, 3)

      const i = (y * mw + x) * 4
      data[i] = r
      data[i + 1] = gr
      data[i + 2] = b
      data[i + 3] = clamp01(glow * 0.62 + haze) * 0.85 * 255
    }
  }
  sctx.putImageData(img, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, w, h)
}

// ---------- Stars ----------

type Star = {
  x: number // pixels
  y: number
  r: number // radius in pixels
  alpha: number // base brightness
  color: string
  hero: boolean // big bright star with a glow and sparkle lines
  twinkle: boolean // only some stars twinkle, the rest are drawn once
  speed: number
  phase: number
}

const STAR_COLORS = ['#ffffff', '#ffffff', '#e4eaff', '#c9d6ff', '#b9ccff', '#fff1d6', '#ffe0b8']

function makeStars(w: number, h: number): Star[] {
  const rand = seededRandom(42)
  const g = bandGeometry(w, h)
  const area = w * h
  const stars: Star[] = []

  const add = (x: number, y: number, kind: 'dust' | 'normal' | 'hero') => {
    if (x < -5 || x > w + 5 || y < -5 || y > h + 5) return
    const hero = kind === 'hero'
    stars.push({
      x,
      y,
      r: hero ? 1.3 + rand() * 1.0 : kind === 'dust' ? 0.2 + rand() * 0.45 : 0.3 + rand() * rand() * 1.1,
      alpha: hero ? 0.9 + rand() * 0.1 : kind === 'dust' ? 0.2 + rand() * 0.5 : 0.3 + rand() * 0.65,
      color: STAR_COLORS[Math.floor(rand() * STAR_COLORS.length)],
      hero,
      twinkle: hero || (kind === 'normal' && rand() < 0.3),
      speed: 0.4 + rand() * 1.5,
      phase: rand() * Math.PI * 2,
    })
  }

  // Stars spread across the whole sky (more screen = more stars, capped).
  const scattered = Math.min(2200, Math.round(area / 850))
  for (let i = 0; i < scattered; i++) add(rand() * w, rand() * h, 'normal')

  // A few big, bright "hero" stars.
  const heroes = Math.max(8, Math.round(area / 90000))
  for (let i = 0; i < heroes; i++) add(rand() * w, rand() * h * 0.85, 'hero')

  // Thousands of tiny faint stars packed along the Milky Way.
  const inBand = Math.round(scattered * 3)
  for (let i = 0; i < inBand; i++) {
    const along = (rand() * 1.2 - 0.1) * g.len
    const side = gaussian(rand) * g.width * 1.1
    const bx = g.ax + g.ux * along - g.uy * side
    const by = g.ay + g.uy * along + g.ux * side
    add((bx / g.aspect) * w, by * h, rand() < 0.85 ? 'dust' : 'normal')
  }
  return stars
}

function drawStar(ctx: CanvasRenderingContext2D, s: Star, alpha: number) {
  if (s.hero) {
    // Soft halo
    const R = s.r * 7
    const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R)
    halo.addColorStop(0, 'rgba(215, 226, 255, 0.5)')
    halo.addColorStop(0.25, 'rgba(190, 205, 255, 0.14)')
    halo.addColorStop(1, 'rgba(190, 205, 255, 0)')
    ctx.globalAlpha = alpha
    ctx.fillStyle = halo
    ctx.fillRect(s.x - R, s.y - R, R * 2, R * 2)
    // Thin cross-shaped sparkle
    ctx.fillStyle = s.color
    ctx.globalAlpha = alpha * 0.55
    const L = s.r * 6
    ctx.fillRect(s.x - L, s.y - 0.35, L * 2, 0.7)
    ctx.fillRect(s.x - 0.35, s.y - L, 0.7, L * 2)
  }
  ctx.globalAlpha = alpha
  ctx.fillStyle = s.color
  ctx.beginPath()
  ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
  ctx.fill()
}

// ---------- Intro: flying through space ----------

type WarpStar = { x: number; y: number; z: number; pz: number; color: string }
const WARP_COLORS = ['#ffffff', '#ffffff', '#bfe3ff', '#d9c8ff', '#ffe2b0', '#9fe8ff']

function makeWarpStars(count: number): WarpStar[] {
  return Array.from({ length: count }, () => {
    const z = 0.1 + Math.random() * 0.9
    return {
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z,
      pz: z,
      color: WARP_COLORS[Math.floor(Math.random() * WARP_COLORS.length)],
    }
  })
}

// p goes 0 → 1 over the intro. Stars rush toward you fast, then slow to a stop.
function drawWarp(ctx: CanvasRenderingContext2D, stars: WarpStar[], w: number, h: number, p: number, dt: number) {
  const cx = w * 0.5
  const cy = h * 0.46
  const R = Math.max(w, h) * 0.6
  const speed = 3.4 * Math.pow(1 - p, 2.2) + 0.015
  const fade = clamp01((1 - p) * 2.6)

  ctx.lineCap = 'round'
  for (const s of stars) {
    s.pz = s.z
    s.z -= speed * dt
    if (s.z < 0.03) {
      // Flew past us: start again far away.
      s.x = Math.random() * 2 - 1
      s.y = Math.random() * 2 - 1
      s.z = 1
      s.pz = 1
    }
    const x1 = cx + (s.x / s.pz) * R
    const y1 = cy + (s.y / s.pz) * R
    const x2 = cx + (s.x / s.z) * R
    const y2 = cy + (s.y / s.z) * R
    ctx.globalAlpha = fade * clamp01(1.15 - s.z)
    ctx.strokeStyle = s.color
    ctx.lineWidth = Math.min(2.6, 0.35 + 0.28 / s.z)
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2 + 0.01, y2 + 0.01)
    ctx.stroke()
  }

  // A soft bloom of light as we "drop out" of warp speed.
  const flash = 0.24 * Math.exp(-Math.pow((p - 0.7) / 0.09, 2))
  if (flash > 0.004) {
    const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.2)
    bloom.addColorStop(0, `rgba(205, 212, 255, ${flash})`)
    bloom.addColorStop(1, 'rgba(205, 212, 255, 0)')
    ctx.globalAlpha = 1
    ctx.fillStyle = bloom
    ctx.fillRect(0, 0, w, h)
  }
  ctx.globalAlpha = 1
}

// ---------- Shooting stars ----------

type Meteor = { x: number; y: number; vx: number; vy: number; start: number; life: number }

function drawMeteor(ctx: CanvasRenderingContext2D, m: Meteor, time: number) {
  const q = (time - m.start) / m.life
  if (q < 0 || q > 1) return false
  const x = m.x + m.vx * q
  const y = m.y + m.vy * q
  const len = Math.hypot(m.vx, m.vy)
  const tail = 110
  const tx = x - (m.vx / len) * tail
  const ty = y - (m.vy / len) * tail
  const grad = ctx.createLinearGradient(x, y, tx, ty)
  grad.addColorStop(0, 'rgba(255,255,255,0.95)')
  grad.addColorStop(1, 'rgba(180,200,255,0)')
  ctx.globalAlpha = Math.sin(Math.PI * q)
  ctx.strokeStyle = grad
  ctx.lineWidth = 1.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(tx, ty)
  ctx.stroke()
  ctx.globalAlpha = 1
  return true
}

// ---------- The component ----------

export function SkyBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let twinklers: Star[] = []
    // The part of the sky that never changes (Milky Way + steady stars) is
    // drawn once onto this hidden canvas, then copied each frame — much
    // cheaper than redrawing thousands of stars.
    const staticLayer = document.createElement('canvas')
    let w = 0
    let h = 0
    let skyW = 0
    let skyH = 0
    let dpr = 1

    // Intro state (-1 means "no intro / already finished")
    let introStart = reducedMotion ? -1 : performance.now()
    const warpStars = reducedMotion ? [] : makeWarpStars(560)

    let meteor: Meteor | null = null
    let nextMeteorAt = performance.now() + INTRO_MS + 2500

    // Floating dust specks (positions are 0–1 across the screen; z = nearness).
    const dust = reducedMotion
      ? []
      : Array.from({ length: 46 }, () => ({
          x: Math.random(),
          y: Math.random(),
          z: 0.2 + Math.random() * 0.8,
          phase: Math.random() * Math.PI * 2,
        }))

    // Where the mouse is, from -1 (left/top) to 1 (right/bottom).
    let pointerX = 0
    let pointerY = 0
    let lookX = 0
    let lookY = 0
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointerX = (e.clientX / window.innerWidth) * 2 - 1
      pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    if (!reducedMotion) window.addEventListener('pointermove', onPointerMove, { passive: true })

    const setup = () => {
      // Measure the canvas itself, not the window. On phones the canvas is as
      // tall as the screen WITHOUT the address bar (see the CSS), so its size
      // stays the same when the bar slides in and out.
      w = canvas.clientWidth || window.innerWidth
      h = canvas.clientHeight || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      // The sky is painted a bit BIGGER than the screen, so there is spare
      // sky past every edge to slide into view as it slowly drifts.
      skyW = w * SKY_OVERSIZE
      skyH = h * SKY_OVERSIZE
      staticLayer.width = Math.round(skyW * dpr)
      staticLayer.height = Math.round(skyH * dpr)
      const stars = makeStars(skyW, skyH)
      twinklers = reducedMotion ? [] : stars.filter((s) => s.twinkle)

      const sctx = staticLayer.getContext('2d')!
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sctx.clearRect(0, 0, skyW, skyH)
      paintMilkyWay(sctx, skyW, skyH)
      for (const s of stars) {
        if (!reducedMotion && s.twinkle) continue
        drawStar(sctx, s, s.alpha)
      }
      sctx.globalAlpha = 1
    }

    let lastTime = performance.now()
    const render = (time: number) => {
      const dt = Math.min(0.05, Math.max(0, (time - lastTime) / 1000))
      lastTime = time

      // How far through the intro we are (1 = finished).
      let p = 1
      if (introStart >= 0) {
        p = clamp01((time - introStart) / INTRO_MS)
        if (p >= 1) introStart = -1
      }
      // The real sky fades in during the second half of the intro.
      const skyAlpha = p >= 1 ? 1 : smoothstep(0.42, 1, p)

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // --- Slow drift: the whole sky glides and tilts very gently, like
      // watching the night sky turn. `depth` > 1 moves a layer a bit more,
      // so the twinkling stars feel closer than the Milky Way behind them.
      const t = reducedMotion ? 0 : time / 1000
      // The sky also leans a little toward the mouse (eased, so it glides).
      lookX += (pointerX - lookX) * Math.min(1, dt * 2.5)
      lookY += (pointerY - lookY) * Math.min(1, dt * 2.5)
      const driftX = Math.sin(t * 0.05) * w * 0.022 - lookX * w * 0.012
      const driftY = Math.cos(t * 0.037) * h * 0.02 - lookY * h * 0.012
      const tilt = Math.sin(t * 0.028) * 0.02
      const placeSky = (depth: number) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.translate(w / 2 + driftX * depth, h / 2 + driftY * depth)
        ctx.rotate(tilt)
        ctx.translate(-skyW / 2, -skyH / 2)
      }

      if (skyAlpha > 0) {
        placeSky(1)
        ctx.globalAlpha = skyAlpha
        ctx.drawImage(staticLayer, 0, 0, skyW, skyH)

        placeSky(1.35)
        for (const s of twinklers) {
          // Brightness gently rises and falls on a slow wave.
          const wave = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase)
          drawStar(ctx, s, s.alpha * wave * skyAlpha)
        }
        ctx.globalAlpha = 1
      }
      // Back to normal screen coordinates for the dust, intro and shooting stars.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Space dust: a few soft specks floating slowly past, close to the
      // 'camera'. Bigger specks are nearer, so they move faster.
      if (skyAlpha > 0) {
        ctx.fillStyle = '#cfe0ff'
        for (const d of dust) {
          d.x = (d.x + (0.004 + 0.012 * d.z) * dt + 1) % 1
          d.y = (d.y - (0.002 + 0.007 * d.z) * dt + 1) % 1
          const x = d.x * w + Math.sin(t * 0.4 + d.phase) * 12 * d.z - lookX * 30 * d.z
          const y = d.y * h + Math.cos(t * 0.3 + d.phase) * 8 * d.z - lookY * 30 * d.z
          const r = 0.6 + d.z * 1.5
          ctx.globalAlpha = skyAlpha * (0.05 + 0.1 * d.z)
          ctx.beginPath()
          ctx.arc(x, y, r * 2.6, 0, Math.PI * 2) // soft outer glow
          ctx.fill()
          ctx.globalAlpha = skyAlpha * (0.25 + 0.4 * d.z)
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2) // bright centre
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }

      if (p < 1) {
        drawWarp(ctx, warpStars, w, h, p, dt)
      } else if (!reducedMotion) {
        // Every so often, a shooting star crosses the upper sky.
        if (!meteor && time > nextMeteorAt) {
          const dir = Math.random() < 0.5 ? -1 : 1
          meteor = {
            x: w * (0.2 + Math.random() * 0.6),
            y: h * (0.05 + Math.random() * 0.3),
            vx: dir * (220 + Math.random() * 180),
            vy: 90 + Math.random() * 80,
            start: time,
            life: 900 + Math.random() * 500,
          }
        }
        if (meteor && !drawMeteor(ctx, meteor, time)) {
          meteor = null
          nextMeteorAt = time + 3000 + Math.random() * 5000
        }
      }
    }

    // Animation loop. Full speed during the intro; afterwards ~30 frames a
    // second is plenty for slow twinkling and saves battery.
    let lastDraw = 0
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      if (introStart < 0 && !meteor && time - lastDraw < 33) return
      lastDraw = time
      render(time)
    }

    setup()
    render(performance.now())
    if (!reducedMotion) frame = requestAnimationFrame(loop)

    // Redraw for the new size when the window changes.
    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        // Only repaint the sky when the size REALLY changed (rotating a phone,
        // resizing a window). Phone browsers fire "resize" every time the
        // address bar hides or shows while scrolling; repainting then made
        // the background visibly jump.
        const newW = canvas.clientWidth || window.innerWidth
        const newH = canvas.clientHeight || window.innerHeight
        if (newW === w && Math.abs(newH - h) < 120) return
        // The size really changed (this also happens right after a reload on
        // some phones, when the browser settles on its final screen size).
        // Instead of snapping to the new sky, fade the old one out, repaint
        // while it's invisible, then fade the new one in.
        canvas.style.opacity = '0'
        window.clearTimeout(fadeTimer)
        fadeTimer = window.setTimeout(() => {
          setup()
          render(performance.now())
          canvas.style.opacity = '1'
        }, 320)
      }, 120)
    }
    let fadeTimer = 0
    // Watch the canvas itself (not just the window), so ANY change to its
    // on-screen size is noticed, e.g. a scrollbar appearing.
    const sizeWatcher = new ResizeObserver(onResize)
    sizeWatcher.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(resizeTimer)
      window.clearTimeout(fadeTimer)
      sizeWatcher.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [reducedMotion])

  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={canvasRef} className="sky__stars" />
      <div className="sky__nebula" />
      <div className="sky__vignette" />
    </div>
  )
}
