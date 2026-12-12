import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import bridal from '../data/bridal.json'
import SiteHeader from '../components/SiteHeader'
import {
  getNextOutlineItem,
  setActiveOutlineSection,
} from '../lib/outlineAccess'

type PartyPerson = (typeof bridal.bridesmaids)[number]

function PartyFigure({ person }: { person: PartyPerson }) {
  return (
    <figure className={person.figureClass.join(' ')}>
      <div className="ph">
        <img src={person.imageSrc} alt={person.imageAlt} />
      </div>
      <figcaption>
        {person.name}
        <span>{person.role}</span>
      </figcaption>
    </figure>
  )
}

function PartySection({
  heading,
  headingClassName,
  people,
}: {
  heading: string
  headingClassName?: string
  people: PartyPerson[]
}) {
  const [featured, ...rest] = people

  return (
    <>
      <h2 className={headingClassName ?? 'bridal-heading'}>{heading}</h2>
      {featured && (
        <div className="bridesmaid-grid bridesmaid-featured">
          <PartyFigure person={featured} />
        </div>
      )}
      {rest.length > 0 && (
        <div className="bridesmaid-grid">
          {rest.map((person) => (
            <PartyFigure key={person.name} person={person} />
          ))}
        </div>
      )}
    </>
  )
}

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

          <PartySection
            heading={bridal.page.sectionHeadings[0]}
            people={bridal.bridesmaids}
          />
          <PartySection
            heading={bridal.page.sectionHeadings[1]}
            headingClassName="bridal-heading bridal-heading-later"
            people={bridal.groomsmen}
          />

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
