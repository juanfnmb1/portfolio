import { useEffect, useRef, type RefObject } from 'react'
import type { Entry } from '../content/portfolio'
import { EntryContent } from './EntryContent'
import { Icon } from './Icon'
import './Panels.css'

// ---------------------------------------------------------------------
// Phones only: the full-screen "Read more" view.
// It uses the browser's built-in <dialog>, which gives us for free:
//   • Escape closes it
//   • keyboard focus stays inside while it's open
//   • the page behind can't be clicked
// On close we put focus back on the "Read more" button, and the page
// behind keeps its scroll position (we only freeze scrolling, never move it).
// ---------------------------------------------------------------------

type Props = {
  entry: Entry
  id: string
  open: boolean
  onClose: () => void
  returnFocusRef: RefObject<HTMLButtonElement | null>
}

export function EntryDialog({ entry, id, open, onClose, returnFocusRef }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Open or close the real <dialog> to match the `open` value.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.scrollTop = 0
      // Stop the page behind from scrolling while the dialog is up.
      document.documentElement.classList.add('is-locked')
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Fires however it was closed: the X button, Escape, or code.
  const handleClose = () => {
    document.documentElement.classList.remove('is-locked')
    onClose()
    // preventScroll keeps the page exactly where it was.
    returnFocusRef.current?.focus({ preventScroll: true })
  }

  // Safety net: if this view disappears while open (e.g. the window is
  // resized to desktop), make sure the page can scroll again.
  useEffect(() => () => document.documentElement.classList.remove('is-locked'), [])

  return (
    <dialog ref={dialogRef} id={id} className="entry-dialog" aria-labelledby={`${id}-title`} onClose={handleClose}>
      <div className="entry-dialog__bar">
        <button type="button" className="entry-dialog__close" onClick={() => dialogRef.current?.close()} autoFocus>
          <Icon name="close" size={18} />
          <span>Close</span>
        </button>
      </div>
      <div className="entry-dialog__body">
        <EntryContent entry={entry} variant="full" titleId={`${id}-title`} />
      </div>
    </dialog>
  )
}
