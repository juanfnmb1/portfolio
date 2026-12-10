import { useEffect, useRef } from 'react'
import type { Entry } from '../content/portfolio'
import { EntryContent } from './EntryContent'
import './Panels.css'

// Desktop only: the big glass panel on the right that shows the FULL
// entry for the selected star. You can keep clicking stars on the left
// and the panel swaps its content in place.
export function DesktopPanel({ entry, id }: { entry: Entry; id: string }) {
  const ref = useRef<HTMLElement>(null)

  // When you switch stars, jump back to the top of the panel.
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 })
  }, [entry.id])

  return (
    // tabIndex lets keyboard users focus the panel and scroll it with arrow keys.
    <section ref={ref} id={id} className="desktop-panel" aria-labelledby={`${id}-title`} tabIndex={0}>
      {/* key= makes the content fade in fresh for each star */}
      <div key={entry.id} className="fade-in">
        <EntryContent entry={entry} variant="full" titleId={`${id}-title`} />
      </div>
    </section>
  )
}
