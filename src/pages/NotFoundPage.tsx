import { Link } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader'

export default function NotFoundPage() {
  return (
    <>
      <SiteHeader homePrefix="/" />
      <main className="screen center">
        <div className="inner" style={{ textAlign: 'center' }}>
          <p className="section-kicker">404</p>
          <h2>Page not found</h2>
          <p>This path is not part of the GEOVIC wedding site.</p>
          <Link to="/" className="wedding-button">
            Back home
          </Link>
        </div>
      </main>
    </>
  )
}
