import type { IconName } from '../content/portfolio'

// Simple line icons drawn in SVG. Add a new one by adding a case below
// and its name to IconName in src/content/portfolio.ts.
type Name = IconName | 'linkedin' | 'file' | 'close' | 'chevron-left' | 'chevron-right' | 'chevron-down'

export function Icon({ name, size = 18 }: { name: Name; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
  }
  switch (name) {
    case 'next': // Next.js: a bold "N"
      return (
        <svg {...common} strokeWidth={2}>
          <path d="M7 18V6l10 12V6" />
        </svg>
      )
    case 'database':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="6" rx="7" ry="2.6" />
          <path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6" />
          <path d="M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
        </svg>
      )
    case 'code':
      return (
        <svg {...common}>
          <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />
        </svg>
      )
    case 'brain':
      return (
        <svg {...common}>
          <path d="M9 4.5a2.5 2.5 0 0 0-2.5 2.5A3 3 0 0 0 4 10a3 3 0 0 0 1 2.3A3 3 0 0 0 6.5 18 2.5 2.5 0 0 0 9 19.5h.5V4.5z" />
          <path d="M15 4.5A2.5 2.5 0 0 1 17.5 7 3 3 0 0 1 20 10a3 3 0 0 1-1 2.3 3 3 0 0 1-1.5 5.7 2.5 2.5 0 0 1-2.5 1.5h-.5V4.5z" />
        </svg>
      )
    case 'puzzle': // a small grid, like an ARC puzzle
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
        </svg>
      )
    case 'spark':
      return (
        <svg {...common}>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
          <path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
        </svg>
      )
    case 'pen':
      return (
        <svg {...common}>
          <path d="M14.5 5.5l4 4L9 19l-5 1 1-5z" />
          <path d="M12.5 7.5l4 4" />
        </svg>
      )
    case 'layout':
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <path d="M3.5 9h17M9.5 9v10.5" />
        </svg>
      )
    case 'film':
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <path d="M7.5 4.5v15M16.5 4.5v15M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4" />
        </svg>
      )
    case 'cap':
      return (
        <svg {...common}>
          <path d="M2.5 9.5L12 5l9.5 4.5L12 14z" />
          <path d="M6.5 11.5v4.5c1.5 1.3 3.4 2 5.5 2s4-.7 5.5-2v-4.5" />
        </svg>
      )
    case 'compass':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M15.5 8.5l-2 5-5 2 2-5z" />
        </svg>
      )
    case 'layers': // stacked layers = the whole stack, front to back
      return (
        <svg {...common}>
          <path d="M12 4l8.5 4.5L12 13 3.5 8.5z" />
          <path d="M3.5 12.5L12 17l8.5-4.5" />
          <path d="M3.5 16.5L12 21l8.5-4.5" />
        </svg>
      )
    case 'plug': // a plug = connecting services
      return (
        <svg {...common}>
          <path d="M9 3.5v4M15 3.5v4" />
          <path d="M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0z" />
          <path d="M12 16v4.5" />
        </svg>
      )
    case 'webhook': // three linked dots: one event pinging other services
      return (
        <svg {...common}>
          <circle cx="12" cy="6" r="2.5" />
          <circle cx="6" cy="17.5" r="2.5" />
          <circle cx="18" cy="17.5" r="2.5" />
          <path d="M10.8 8.2L7.2 15.3M13.2 8.2l3.6 7.1M8.5 17.5h7" />
        </svg>
      )
    case 'devices': // a monitor and a phone = works on every screen size
      return (
        <svg {...common}>
          <rect x="2.5" y="4" width="14" height="10" rx="1.5" />
          <path d="M7 18h5M9.5 14v4" />
          <rect x="16" y="9" width="5.5" height="11" rx="1.2" />
          <path d="M18.5 17.8h.5" />
        </svg>
      )
    case 'megaphone': // a megaphone = marketing
      return (
        <svg {...common}>
          <path d="M3.5 10v4a1 1 0 0 0 1 1H7l7 4.5v-15L7 9H4.5a1 1 0 0 0-1 1z" />
          <path d="M7 15l1.2 4.5h2.3L9.6 15.6M17.5 9.5a3.5 3.5 0 0 1 0 5" />
        </svg>
      )
    case 'store': // a small shop front = small businesses
      return (
        <svg {...common}>
          <path d="M4 9.5V20h16V9.5" />
          <path d="M3 9.5l1.6-5h14.8l1.6 5a2.6 2.6 0 0 1-4.5 1.6 2.6 2.6 0 0 1-4.5 0 2.6 2.6 0 0 1-4.5 0A2.6 2.6 0 0 1 3 9.5z" />
          <path d="M10 20v-5h4v5" />
        </svg>
      )
    case 'shield': // a shield with a check = security
      return (
        <svg {...common}>
          <path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5.1-7.5-9.5V6z" />
          <path d="M9 12l2.2 2.2L15.5 10" />
        </svg>
      )
    case 'pulse': // a heartbeat line = healthcare
      return (
        <svg {...common}>
          <path d="M3 12h4l2-5 3.5 10 2.5-6.5 1.5 1.5H21" />
        </svg>
      )
    case 'phone': // a smartphone = mobile apps
      return (
        <svg {...common}>
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M11 18h2" />
        </svg>
      )
    case 'terminal': // a terminal prompt = AI coding tools
      return (
        <svg {...common}>
          <rect x="3" y="4.5" width="18" height="15" rx="2" />
          <path d="M7 10l3 2.5L7 15M12.5 15H17" />
        </svg>
      )
    case 'python': // two interlocking rounded halves, a nod to the Python logo
      return (
        <svg {...common}>
          <path d="M12 3.5H9.5a3 3 0 0 0-3 3v2.5h6" />
          <path d="M6.5 9H5.5a2.5 2.5 0 0 0 0 5h1v1.5a3 3 0 0 0 3 3H12" />
          <path d="M12 20.5h2.5a3 3 0 0 0 3-3V15h-6" />
          <path d="M17.5 15h1a2.5 2.5 0 0 0 0-5h-1V6.5a3 3 0 0 0-3-3H12" />
          <path d="M9.5 6.2h.01M14.5 17.8h.01" />
        </svg>
      )
    case 'bot': // a small robot head = AI agents
      return (
        <svg {...common}>
          <rect x="4.5" y="8" width="15" height="11" rx="3" />
          <path d="M12 8V4.5M12 4.5h.01M9.3 13h.01M14.7 13h.01M2.5 12.5v2M21.5 12.5v2" />
        </svg>
      )
    case 'mail':
      return (
        <svg {...common}>
          <rect x="3" y="5.5" width="18" height="13" rx="2" />
          <path d="M3.5 7l8.5 6 8.5-6" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
          <path d="M8 10.5v6M8 7.5v.01M11.5 16.5v-6M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1.9 2.1 2.6v3.5" />
        </svg>
      )
    case 'file':
      return (
        <svg {...common}>
          <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z" />
          <path d="M14 3.5v5h5M9 13h6M9 16.5h6" />
        </svg>
      )
    case 'close':
      return (
        <svg {...common} strokeWidth={2}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      )
    case 'chevron-left':
      return (
        <svg {...common} strokeWidth={2}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      )
    case 'chevron-right':
      return (
        <svg {...common} strokeWidth={2}>
          <path d="M9 5l7 7-7 7" />
        </svg>
      )
    case 'chevron-down':
      return (
        <svg {...common} strokeWidth={2}>
          <path d="M5 9l7 7 7-7" />
        </svg>
      )
  }
}
