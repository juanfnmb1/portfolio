import { useRef, useState, type CSSProperties } from 'react'
import { Constellation } from './components/Constellation'
import { DesktopPanel } from './components/DesktopPanel'
import { EntryDialog } from './components/EntryDialog'
import { Header } from './components/Header'
import { MobileCard } from './components/MobileCard'
import { SkyBackground } from './components/SkyBackground'
import { entries } from './content/portfolio'
import { useIsDesktop } from './lib/hooks'
import './App.css'

// ---------------------------------------------------------------------
// The whole page. It remembers two things:
//   1. which star is selected (starts on the first one: LPT Realty)
//   2. whether the phone "Read more" view is open
// Wide screens get the side panel; phones get the card + full-screen view.
// ---------------------------------------------------------------------

const DETAILS_ID = 'entry-details'
const DIALOG_ID = 'entry-dialog'

export default function App() {
  const [selectedId, setSelectedId] = useState(entries[0].id)
  const [dialogOpen, setDialogOpen] = useState(false)
  const readMoreRef = useRef<HTMLButtonElement>(null)
  const isDesktop = useIsDesktop()

  const selected = entries.find((e) => e.id === selectedId) ?? entries[0]

  // If the window grows to desktop size while "Read more" is open,
  // close it — the side panel already shows everything.
  if (isDesktop && dialogOpen) setDialogOpen(false)

  return (
    <>
      <SkyBackground />

      <div className="page">
        <a className="skip-link" href={`#${DETAILS_ID}`}>
          Skip to details
        </a>

        <Header />

        <main className="layout">
          <div className="layout__sky">
            <Constellation
              entries={entries}
              selectedId={selectedId}
              onSelect={setSelectedId}
              isDesktop={isDesktop}
              controlsId={DETAILS_ID}
            />
          </div>

          {/* The panel/card slides in a moment after the constellation appears */}
          <div className="layout__details arrive arrive--panel" style={{ '--order': 6 } as CSSProperties}>
            {isDesktop ? (
              <DesktopPanel entry={selected} id={DETAILS_ID} />
            ) : (
              <MobileCard
                entry={selected}
                id={DETAILS_ID}
                onReadMore={() => setDialogOpen(true)}
                readMoreRef={readMoreRef}
                dialogId={DIALOG_ID}
              />
            )}
          </div>
        </main>
      </div>

      {!isDesktop && (
        <EntryDialog
          entry={selected}
          id={DIALOG_ID}
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          returnFocusRef={readMoreRef}
        />
      )}
    </>
  )
}
