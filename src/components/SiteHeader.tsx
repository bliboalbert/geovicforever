import { Link } from 'react-router-dom'

/** Primary nav: only the first three public pages (Home, Welcome, Celebration). */
export default function SiteHeader() {
  return (
    <header className="nav">
      <Link className="brand" to="/">
        GEOVIC
      </Link>
      <nav aria-label="Main">
        <Link to="/welcome">Welcome</Link>
        <Link to="/outline">Celebration</Link>
      </nav>
    </header>
  )
}
