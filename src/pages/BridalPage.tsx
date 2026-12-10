import { Link } from 'react-router-dom'
import bridal from '../data/bridal.json'
import SiteHeader from '../components/SiteHeader'

export default function BridalPage() {
  return (
    <>
      <SiteHeader homePrefix="/" />
      <main className="bridal-team screen center">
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

          <Link to={bridal.page.backLink.href} className="wedding-button">
            {bridal.page.backLink.label}
          </Link>
        </div>
      </main>
    </>
  )
}
