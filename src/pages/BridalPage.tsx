import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import bridal from '../data/bridal.json'
import SiteHeader from '../components/SiteHeader'
import {
  getNextOutlineItem,
  setActiveOutlineSection,
} from '../lib/outlineAccess'

export default function BridalPage() {
  const next = getNextOutlineItem('bridal')

  // Coming from the mid-page outline keeps scroll position; reset so party photos show.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <SiteHeader homePrefix="/" />
      <main className="bridal-team screen center" id="bridal">
        <div className="inner">
          <h1>{bridal.page.heading}</h1>

          <h2 className="bridal-heading">{bridal.page.sectionHeadings[0]}</h2>
          <div className="bridesmaid-grid">
            {bridal.bridesmaids.map((person) => (
              <figure
                key={person.name}
                className={person.figureClass.join(' ')}
              >
                <div className="ph">
                  <img src={person.imageSrc} alt={person.imageAlt} />
                </div>
                <figcaption>
                  {person.name}
                  <span>{person.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <h2 className="bridal-heading bridal-heading-later">
            {bridal.page.sectionHeadings[1]}
          </h2>
          <div className="bridesmaid-grid">
            {bridal.groomsmen.map((person) => (
              <figure
                key={person.name}
                className={person.figureClass.join(' ')}
              >
                <div className="ph">
                  <img src={person.imageSrc} alt={person.imageAlt} />
                </div>
                <figcaption>
                  {person.name}
                  <span>{person.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <nav className="outline-section-nav" aria-label="Outline navigation">
            <Link
              to={{ pathname: '/', hash: 'outline' }}
              className="guest-text-link outline-back"
              onClick={() => setActiveOutlineSection(null)}
            >
              ← Celebration Order of Events
            </Link>
            {next && (
              <Link
                to={
                  next.href.startsWith('#')
                    ? { pathname: '/', hash: next.href.slice(1) }
                    : next.href
                }
                className="wedding-button outline-next"
                onClick={() => setActiveOutlineSection(next.id)}
              >
                Next: {next.label}
              </Link>
            )}
          </nav>
        </div>
      </main>
    </>
  )
}
