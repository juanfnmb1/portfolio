import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { EntryImage } from '../content/portfolio'
import { asset } from '../lib/asset'
import { usePrefersReducedMotion } from '../lib/hooks'
import { Icon } from './Icon'
import './Carousel.css'

// ---------------------------------------------------------------------
// Image carousel for an entry.
//  • 0 images → nothing is shown at all.
//  • 1 image  → just the picture and caption, no arrows.
//  • 2+       → swipe (phones), Previous / Next buttons, arrow keys,
//               and a "2 / 3" counter.
// Swiping uses the browser's own scroll-snapping, so it feels native.
// ---------------------------------------------------------------------

// Slide positions are measured, not computed from the width: slides can be a
// fraction of a pixel wide, and width × index drifts off by a pixel or so.
function slideOffset(track: HTMLElement, i: number): number {
  const slide = track.children[i] as HTMLElement | undefined
  if (!slide) return 0
  return slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft
}

// Where slide i starts, worked out from the layout alone (not from the
// current scroll), and never past the end of the strip. Used after the
// carousel changes size, when the scroll position can't be trusted: an
// iPhone turned upright can still report the old, wider scroll position,
// which sits past the last image and shows only empty space.
function restingOffset(track: HTMLElement, i: number): number {
  const slide = track.children[i] as HTMLElement | undefined
  const first = track.children[0] as HTMLElement | undefined
  if (!slide || !first) return 0
  const end = track.scrollWidth - track.clientWidth
  // Distance from the first slide: the same however far the strip is
  // scrolled, and exact to the fraction of a pixel.
  const distance = slide.getBoundingClientRect().left - first.getBoundingClientRect().left
  return Math.max(0, Math.min(distance, end))
}

function nearestSlide(track: HTMLElement, count: number): number {
  let best = 0
  for (let i = 1; i < count; i++) {
    if (Math.abs(slideOffset(track, i) - track.scrollLeft) < Math.abs(slideOffset(track, best) - track.scrollLeft)) best = i
  }
  return best
}

export function Carousel({ images, label }: { images: EntryImage[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  // The same index, readable inside the resize watcher below without
  // restarting it every time the slide changes.
  const indexRef = useRef(0)
  // While the phone is rotating, the strip jumps around as it resizes, and
  // reading "which image is showing" then gives the wrong answer (it landed
  // you on image 2 instead of 3). Until this time, the current image is
  // left alone.
  const resizingUntilRef = useRef(0)
  const reducedMotion = usePrefersReducedMotion()
  const multiple = images.length > 1

  // Figure out which slide is showing once the track STOPS moving
  // (after a swipe, a button, or the keyboard). Reading it mid-scroll made
  // the caption flip back and forth while the slide was still sliding.
  useEffect(() => {
    const track = trackRef.current
    if (!track || !multiple) return
    let settleTimer = 0
    const settle = () => {
      window.clearTimeout(settleTimer)
      if (Date.now() < resizingUntilRef.current) return
      setIndex(nearestSlide(track, images.length))
    }
    // Browsers with a "scroll finished" event tell us directly; for the
    // rest, wait until no scroll has happened for a short moment.
    const onScroll = () => {
      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(settle, 120)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    track.addEventListener('scrollend', settle)
    return () => {
      window.clearTimeout(settleTimer)
      track.removeEventListener('scroll', onScroll)
      track.removeEventListener('scrollend', settle)
    }
  }, [images.length, multiple])

  useEffect(() => {
    indexRef.current = index
  }, [index])

  // When the carousel changes width (turning a phone sideways and back,
  // leaving a full-screen video), the browser keeps the old scroll position
  // in pixels: slides can end up half on, half off, and the last image can
  // end up scrolled clean out of view. Put the slide you were on back in
  // place whenever the width changes.
  useEffect(() => {
    const track = trackRef.current
    if (!track || !multiple) return
    let lastWidth = track.clientWidth
    let frame = 0
    let lateTimer = 0
    // Setting scrollLeft directly jumps with no animation and works in every
    // browser (older iPhone Safari rejects scrollTo's 'instant' option).
    const realign = () => {
      track.scrollLeft = restingOffset(track, indexRef.current)
    }
    const observer = new ResizeObserver(() => {
      if (track.clientWidth === lastWidth) return
      lastWidth = track.clientWidth
      // Hold the current image steady until the rotation has settled.
      resizingUntilRef.current = Date.now() + 700
      realign()
      // Phones finish laying out a rotation over a few frames, so line it
      // up again once things have settled.
      cancelAnimationFrame(frame)
      window.clearTimeout(lateTimer)
      frame = requestAnimationFrame(realign)
      lateTimer = window.setTimeout(realign, 400)
    })
    observer.observe(track)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(lateTimer)
    }
  }, [multiple])

  // When you move to another slide, stop any video that was playing on the
  // slide you left, so it doesn't keep talking off-screen.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    Array.from(track.children).forEach((slide, i) => {
      if (i !== index) slide.querySelector('video')?.pause()
    })
  }, [index])

  if (images.length === 0) return null

  // Move one image left (-1) or right (+1). The counter and caption are NOT
  // updated here: they update once the slide stops (see the effect above).
  // Updating them mid-glide re-rendered the carousel, and on phones that
  // interrupted the scroll so the image landed one press late.
  const step = (direction: number) => {
    const track = trackRef.current
    if (!track) return
    const from = nearestSlide(track, images.length)
    const target = Math.max(0, Math.min(images.length - 1, from + direction))
    track.scrollTo({ left: slideOffset(track, target), behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!multiple) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    }
  }

  const current = images[index]

  return (
    <section
      className="carousel"
      aria-roledescription={multiple ? 'carousel' : undefined}
      aria-label={`${label} images`}
      onKeyDown={onKeyDown}
    >
      <div className="carousel__viewport">
        <div
          ref={trackRef}
          className={`carousel__track${multiple ? '' : ' carousel__track--single'}`}
          // Lets keyboard users focus the images and use arrow keys.
          tabIndex={multiple ? 0 : undefined}
          aria-label={multiple ? 'Images — use left and right arrow keys to browse' : undefined}
        >
          {images.map((img, i) => (
            <figure
              key={img.src}
              className="carousel__slide"
              role={multiple ? 'group' : undefined}
              aria-roledescription={multiple ? 'slide' : undefined}
              aria-label={multiple ? `${i + 1} of ${images.length}` : undefined}
              aria-hidden={multiple && i !== index ? true : undefined}
            >
              {img.video ? (
                // Video slide: shows the still picture until you press play,
                // and only downloads the video once you do.
                <video
                  src={asset(img.video)}
                  poster={asset(img.src)}
                  controls
                  preload="none"
                  playsInline
                  aria-label={img.alt}
                />
              ) : img.href ? (
                // Linked image: opens the site in a new tab, with a small hint badge.
                <a className="carousel__link" href={img.href} target="_blank" rel="noreferrer" aria-label={`${img.alt} (opens the site in a new tab)`}>
                  <img src={asset(img.src)} alt="" loading="lazy" draggable={false} />
                  <span className="carousel__visit" aria-hidden="true">Visit site ↗</span>
                </a>
              ) : (
                <img src={asset(img.src)} alt={img.alt} loading="lazy" draggable={false} />
              )}
            </figure>
          ))}
        </div>

        {multiple && (
          <>
            <button
              type="button"
              className="carousel__arrow carousel__arrow--prev"
              onClick={() => step(-1)}
              disabled={index === 0}
              aria-label="Previous image"
            >
              <Icon name="chevron-left" size={20} />
            </button>
            <button
              type="button"
              className="carousel__arrow carousel__arrow--next"
              onClick={() => step(1)}
              disabled={index === images.length - 1}
              aria-label="Next image"
            >
              <Icon name="chevron-right" size={20} />
            </button>
          </>
        )}
      </div>

      <div className="carousel__footer">
        {/* The caption updates as you move between images. */}
        {/* key = the image, so a new caption softly fades in instead of
            the text snapping in place. */}
        <p key={current.src} className="carousel__caption" aria-live={multiple ? 'polite' : undefined}>
          {/* Optional bold title on its own line, then the caption. */}
          {current.title && <strong className="carousel__caption-title">{current.title}</strong>}
          {current.caption}
        </p>
        {multiple && (
          <div className="carousel__dots" aria-hidden="true">
            {images.map((img, i) => (
              <span key={img.src} className={`carousel__dot${i === index ? ' is-active' : ''}`} />
            ))}
            <span className="carousel__count">
              {index + 1} / {images.length}
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
