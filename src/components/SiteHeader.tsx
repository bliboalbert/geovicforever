type Props = {
  /** Use "/" on subpages so anchors return to the homepage */
  homePrefix?: string
}

/** Primary nav: only the first three public pages (Home, Welcome, Celebration). */
export default function SiteHeader({ homePrefix = '' }: Props) {
  const href = (hash: string) => `${homePrefix}${hash}`

  return (
    <header className="nav">
      <a className="brand" href={href('#home')}>
        GEOVIC
      </a>
      <nav aria-label="Main">
        <a href={href('#welcome')}>Welcome</a>
        <a href={href('#outline')}>Celebration</a>
      </nav>
    </header>
  )
}
