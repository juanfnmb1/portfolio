import { useEffect, useRef, useState } from 'react'
import type { EntryEmbed } from '../content/portfolio'

// The post is drawn at its native size (504 px wide by default) and then
// scaled down as a whole to fit the box, so nothing inside gets cut off or
// leaves empty space. Change MAX_WIDTH to make it bigger or smaller.
const NATIVE_WIDTH = 504
const MAX_WIDTH = 340

export function Embed({ embed }: { embed: EntryEmbed }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(MAX_WIDTH / NATIVE_WIDTH)

  // Re-measure whenever the box changes width (e.g. rotating a phone).
  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const measure = () => setScale(box.clientWidth / NATIVE_WIDTH)
    measure()
    const watcher = new ResizeObserver(measure)
    watcher.observe(box)
    return () => watcher.disconnect()
  }, [])

  return (
    <figure className="entry__embed">
      <div
        ref={boxRef}
        className="entry__embed-box"
        style={{ maxWidth: MAX_WIDTH, height: embed.height * scale }}
      >
        <iframe
          src={embed.src}
          title={embed.title}
          width={NATIVE_WIDTH}
          height={embed.height}
          loading="lazy"
          allowFullScreen
          style={{ transform: `scale(${scale})` }}
        />
      </div>
      <figcaption>
        {/* Optional bold heading, styled like the carousel image titles. */}
        {embed.heading && <strong className="carousel__caption-title">{embed.heading}</strong>}
        {embed.caption}
      </figcaption>
    </figure>
  )
}
