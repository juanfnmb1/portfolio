import type { Ref } from 'react'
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

export function MobileCard({ entry, id, onReadMore, readMoreRef, dialogId }: Props) {
  return (
    <section id={id} className="mobile-card" aria-labelledby={`${id}-title`}>
      <div key={entry.id} className="fade-in">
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
