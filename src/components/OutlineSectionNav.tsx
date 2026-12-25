import { Link } from 'react-router-dom'
import type { MouseEvent } from 'react'
import {
  getNextOutlineItem,
  type OutlineTarget,
} from '../lib/outlineAccess'

type Props = {
  section: OutlineTarget
  onOpen: (href: string, event?: MouseEvent) => void
  onBackToOutline: (event?: MouseEvent) => void
}

/** Next outline step + return to Celebration Order of Events. */
export default function OutlineSectionNav({
  section,
  onOpen,
  onBackToOutline,
}: Props) {
  const next = getNextOutlineItem(section)

  return (
    <nav className="outline-section-nav" aria-label="Outline navigation">
      <Link
        className="guest-text-link outline-back"
        to="/outline"
        onClick={(event) => {
          event.preventDefault()
          onBackToOutline(event)
        }}
      >
        ← Celebration Order of Events
      </Link>
      {next &&
        (next.href.startsWith('/') ? (
          <Link
            className="wedding-button outline-next"
            to={next.href}
            onClick={() => onOpen(next.href)}
          >
            Next: {next.label}
          </Link>
        ) : (
          <a
            className="wedding-button outline-next"
            href={next.href}
            onClick={(event) => onOpen(next.href, event)}
          >
            Next: {next.label}
          </a>
        ))}
    </nav>
  )
}
