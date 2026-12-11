import { useLayoutEffect, useRef, type Ref } from 'react'
import type { Entry } from '../content/portfolio'
import { EntryContent } from './EntryContent'
import { Icon } from './Icon'
import './Panels.css'

// Phones only: the compact card under the constellation. It shows the
// role, headline, summary and skills, plus a "Read more" button that
// opens the full entry in a full-screen view.
type Props = {
  entry: Entry
  id: string
  onReadMore: () => void
  readMoreRef: Ref<HTMLButtonElement>
  dialogId: string
}

// The card is the same height for every star, but some stars have less text
// than others, which used to leave a big empty gap above "Read more".
// So the summary shows as many lines as fit (1 to 6) before it is cut off with "…".
const MIN_LINES = 1
const MAX_LINES = 6

function fitSummary(box: HTMLElement) {
  const summary = box.querySelector<HTMLElement>('.entry__summary')
  const content = box.firstElementChild as HTMLElement | null
  if (!summary || !content) return
  for (let lines = MAX_LINES; lines >= MIN_LINES; lines--) {
    summary.style.setProperty('-webkit-line-clamp', String(lines))
    summary.style.setProperty('line-clamp', String(lines))
    if (content.offsetHeight <= box.clientHeight) return
  }
}

export function MobileCard({ entry, id, onReadMore, readMoreRef, dialogId }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)

  // Re-fit when the star changes, the screen size changes, or the fonts finish loading.
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const fit = () => fitSummary(box)
    fit()
    document.fonts?.ready.then(fit)
    const watcher = new ResizeObserver(fit)
    watcher.observe(box)
    return () => watcher.disconnect()
  }, [entry.id])

  return (
    <section id={id} className="mobile-card" aria-labelledby={`${id}-title`}>
      <div key={entry.id} ref={boxRef} className="fade-in">
        <EntryContent entry={entry} variant="compact" titleId={`${id}-title`} />
      </div>
      <button
        ref={readMoreRef}
        type="button"
        className="read-more"
        onClick={onReadMore}
        aria-haspopup="dialog"
        aria-controls={dialogId}
      >
        Read more
        <span className="visually-hidden"> about {entry.title}</span>
        <Icon name="chevron-down" size={18} />
      </button>
    </section>
  )
}
