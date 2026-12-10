import { ArrowUpRight } from './Icons'

type Props = {
  /** Use "/" on subpages so anchors return to the homepage */
  homePrefix?: string
}

export default function SiteHeader({ homePrefix = '' }: Props) {
  const href = (hash: string) => `${homePrefix}${hash}`

  return (
    <header className="nav">
      <a className="brand" href={href('#home')}>
        GEOVIC
      </a>
      <nav aria-label="Main">
        <a href={href('#welcome')}>Welcome</a>
        <a href={href('#journey')}>Journey</a>
        <a href={href('#details')}>Details</a>
        <a href={href('#rsvp')} className="nav-rsvp">
          RSVP <ArrowUpRight />
        </a>
      </nav>
    </header>
  )
}
