import type { Entry } from '../content/portfolio'
import { links } from '../content/portfolio'
import { asset } from '../lib/asset'
import { Carousel } from './Carousel'
import { PlaceholderTag } from './Header'
import { Icon } from './Icon'
import './EntryContent.css'

// ---------------------------------------------------------------------
// The text for one star. Used in three places:
//  • the big panel on desktop             (variant "full")
//  • the full-screen "Read more" on phones (variant "full")
//  • the small card on phones              (variant "compact")
// ---------------------------------------------------------------------

type Props = {
  entry: Entry
  variant: 'full' | 'compact'
  /** id put on the title so the surrounding panel can point to it */
  titleId: string
}

export function EntryContent({ entry, variant, titleId }: Props) {
  const full = variant === 'full'

  return (
    <div className={`entry entry--${variant}`}>
      {/* Title + role */}
      <div className="entry__top">
        <h2 id={titleId} className="entry__title">
          {entry.title}
        </h2>
        {entry.current && <span className="entry__badge">Current</span>}
      </div>
      <p className="entry__role">{entry.role}</p>
      {entry.detail && <p className="entry__detail">{entry.detail}</p>}

      <hr className="entry__rule" />

      {/* The one-liner and short summary */}
      <p className="entry__headline">{entry.headline}</p>
      <p className="entry__summary">{entry.summary}</p>

      {/* Skill pills */}
      <ul className="entry__skills" aria-label="Key skills">
        {entry.skills.map((skill) => (
          <li key={skill.label} className="pill">
            <Icon name={skill.icon} size={full ? 20 : 16} />
            <span>{skill.label}</span>
          </li>
        ))}
      </ul>

      {/* Everything below only shows in the full version */}
      {full && (
        <>
          {entry.body.length > 0 && (
            <div className="entry__body">
              {entry.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}

          {entry.highlights.length > 0 && (
            <ul className="entry__highlights">
              {entry.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {/* key= resets the carousel to image 1 when you switch stars */}
          <Carousel key={entry.id} images={entry.images} label={entry.title} />

          {/* An embedded post (LinkedIn etc.). Loads only when scrolled near. */}
          {entry.embed && (
            <figure className="entry__embed">
              <iframe
                src={entry.embed.src}
                title={entry.embed.title}
                height={entry.embed.height}
                loading="lazy"
                allowFullScreen
              />
              <figcaption>{entry.embed.caption}</figcaption>
            </figure>
          )}

          {entry.showContactLinks && <ContactLinks />}
        </>
      )}
    </div>
  )
}

// "Want to learn more?" buttons (LinkedIn + Résumé), shown inside the Origin entry.
// Your email is in the header, so it is not repeated here.
function ContactLinks() {
  return (
    <div className="entry__contact">
      <p className="entry__contact-label">Want to learn more?</p>
      <div className="entry__contact-row">
        <a className="pill pill--link" href={links.linkedin.href} target="_blank" rel="noreferrer">
          <Icon name="linkedin" size={18} />
          <span>{links.linkedin.label}</span>
          <PlaceholderTag show={links.linkedin.placeholder} />
        </a>
        {/* Only shown once a résumé link is filled in (see portfolio.ts). */}
        {links.resume.href && (
          <a className="pill pill--link" href={asset(links.resume.href)} target="_blank" rel="noreferrer">
            <Icon name="file" size={18} />
            <span>{links.resume.label}</span>
            <PlaceholderTag show={links.resume.placeholder} />
          </a>
        )}
      </div>
    </div>
  )
}
