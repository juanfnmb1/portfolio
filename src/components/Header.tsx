import type { CSSProperties } from 'react'
import { links, profile } from '../content/portfolio'
import { asset } from '../lib/asset'
import { Icon } from './Icon'
import './Header.css'

// Shows a small "placeholder" tag next to a link that still has a fake
// value — ONLY on your local dev server, never on the built site.
export function PlaceholderTag({ show }: { show: boolean }) {
  if (!import.meta.env.DEV || !show) return null
  return <span className="placeholder-tag">placeholder</span>
}

// Top of the page: your name, your title, your email, and the links.
export function Header() {
  // "mailto:you@example.com" → "you@example.com" for display
  const emailText = links.email.href.replace(/^mailto:/, '')

  return (
    <header className="site-header">
      <div className="site-header__id">
        <h1 className="site-header__name arrive">{profile.name}</h1>
        <p className="site-header__title arrive" style={{ '--order': 1 } as CSSProperties}>{profile.title}</p>
        <a className="site-header__email arrive" style={{ '--order': 2 } as CSSProperties} href={links.email.href}>
          <Icon name="mail" size={15} />
          <span>{emailText}</span>
          <PlaceholderTag show={links.email.placeholder} />
        </a>
      </div>

      <nav className="site-header__links arrive arrive--right" style={{ '--order': 3 } as CSSProperties} aria-label="Links">
        <a
          className="header-link header-link--icon-on-mobile"
          href={links.linkedin.href}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="linkedin" size={20} />
          <span className="header-link__text">{links.linkedin.label}</span>
          <PlaceholderTag show={links.linkedin.placeholder} />
        </a>
        {/* Only shown once a résumé link is filled in (see portfolio.ts). */}
        {links.resume.href && (
          <a className="header-link header-link--resume" href={asset(links.resume.href)} target="_blank" rel="noreferrer">
            <span>{links.resume.label}</span>
            <PlaceholderTag show={links.resume.placeholder} />
          </a>
        )}
      </nav>
    </header>
  )
}
