import { useSyncExternalStore } from 'react'

// Small helper: returns true/false for a CSS media query and updates live
// when the window is resized (or the user changes a system setting).
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

// true when the visitor has asked their device for less motion.
// We use it to stop the twinkling and skip slide/fade animations.
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

// true on wide screens, where we show the big side panel instead of the card.
export function useIsDesktop(): boolean {
  // Wide AND tall enough. A big phone turned sideways can be over 900px wide
  // but only ~430px tall; it keeps the phone layout (and its open
  // Read more view) instead of flipping to the desktop one.
  return useMediaQuery('(min-width: 900px) and (min-height: 501px)')
}
