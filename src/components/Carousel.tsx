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

export function Carousel({ images, label }: { images: EntryImage[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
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
      const i = Math.round(track.scrollLeft / track.clientWidth)
      setIndex(Math.max(0, Math.min(images.length - 1, i)))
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

  if (images.length === 0) return null

  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const target = Math.max(0, Math.min(images.length - 1, i))
    track.scrollTo({ left: target * track.clientWidth, behavior: reducedMotion ? 'auto' : 'smooth' })
    setIndex(target)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!multiple) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(index - 1)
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
              {img.href ? (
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
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label="Previous image"
            >
              <Icon name="chevron-left" size={20} />
            </button>
            <button
              type="button"
              className="carousel__arrow carousel__arrow--next"
              onClick={() => goTo(index + 1)}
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
