import { Link } from 'react-router-dom'
import site from '../data/site.json'
import SiteHeader from '../components/SiteHeader'
import Countdown from '../components/Countdown'
import RsvpForm from '../components/RsvpForm'
import OutlineSectionNav from '../components/OutlineSectionNav'
import {
  ArrowUpRight,
  CalendarPlus,
  Coffee,
  Compass,
  MapPin,
  Utensils,
} from '../components/Icons'
import { useEffect, useState, type MouseEvent } from 'react'
import {
  GATED_HASHES,
  getActiveOutlineSection,
  outlineTargetFromHref,
  setActiveOutlineSection,
  type OutlineTarget,
} from '../lib/outlineAccess'

function boldHamburg(text: string) {
  const marker = 'Hamburg / East Lexington area'
  const i = text.indexOf(marker)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <strong>{marker}</strong>
      {text.slice(i + marker.length)}
    </>
  )
}

function PlaceIcon({ category }: { category: string }) {
  if (category === 'Coffee') return <Coffee />
  if (category === 'Dining') return <Utensils />
  return <Compass />
}

export default function HomePage() {
  const [storyOpen, setStoryOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<OutlineTarget | null>(
    () => {
      const hash = window.location.hash.replace(/^#/, '')
      const target = outlineTargetFromHref(`#${hash}`)
      const allowed = getActiveOutlineSection()
      return target && allowed === target ? target : null
    },
  )
  const [pendingHash, setPendingHash] = useState<string | null>(null)
  const visibleChapters = site.journey.chapters.filter((c) => !c.inStoryMore)
  const hiddenChapters = site.journey.chapters.filter((c) => c.inStoryMore)

  useEffect(() => {
    const syncFromLocation = () => {
      const hash = window.location.hash.replace(/^#/, '')

      if (hash && GATED_HASHES.has(hash)) {
        const target = outlineTargetFromHref(`#${hash}`)
        const allowed = getActiveOutlineSection()
        if (!target || allowed !== target) {
          setActiveOutlineSection(null)
          setActiveSection(null)
          window.history.replaceState(null, '', '/#outline')
          setPendingHash('outline')
          return
        }
        setActiveSection(target)
        setPendingHash(hash)
        return
      }

      // Public anchors (or bare /) close any revealed gated section.
      if (!hash || hash === 'outline' || hash === 'welcome' || hash === 'home') {
        setActiveOutlineSection(null)
        setActiveSection(null)
        if (hash) setPendingHash(hash)
      }
    }

    syncFromLocation()
    window.addEventListener('hashchange', syncFromLocation)
    window.addEventListener('popstate', syncFromLocation)
    return () => {
      window.removeEventListener('hashchange', syncFromLocation)
      window.removeEventListener('popstate', syncFromLocation)
    }
  }, [])

  useEffect(() => {
    if (!pendingHash) return
    if (GATED_HASHES.has(pendingHash)) {
      const target = outlineTargetFromHref(`#${pendingHash}`)
      if (!target || activeSection !== target) return
    }

    const id = pendingHash
    // Double rAF: wait until the revealed section (and its leading photo) is laid out.
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' })
        setPendingHash(null)
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [activeSection, pendingHash])

  function openFromOutline(href: string, event?: MouseEvent) {
    const target = outlineTargetFromHref(href)
    if (!target) return

    setActiveOutlineSection(target)
    setActiveSection(target === 'bridal' ? null : target)

    if (href.startsWith('/')) {
      // React Router Link handles navigation after bridal unlock.
      return
    }

    event?.preventDefault()
    const id = href.replace(/^#/, '')
    window.history.pushState(null, '', href)
    setPendingHash(id)
  }

  function backToOutline(event?: MouseEvent) {
    event?.preventDefault()
    setActiveOutlineSection(null)
    setActiveSection(null)
    window.history.pushState(null, '', '#outline')
    setPendingHash('outline')
  }

  return (
    <>
      <SiteHeader />

      <section className="screen center hero" id="home">
        <img
          className="bg"
          src={site.hero.imageSrc}
          alt={site.hero.imageAlt}
        />
        <div className="veil" aria-hidden="true" />
        <div className="inner">
          <h1 className="names">
            <span className="nm nm-a">George</span>
            <span className="amp">&amp;</span>
            <span className="nm nm-b">Victoria</span>
          </h1>
        </div>
      </section>

      <div className="photo-caption hero-caption">
        <p className="when">
          June 19, 2027 <span aria-hidden="true">·</span> Lexington &amp;
          Georgetown, Kentucky
        </p>
      </div>

      <figure className="captioned-photo" id="welcome">
        <div className="screen center welcome">
          <img
            className="bg"
            src={site.welcome.imageSrc}
            alt={site.welcome.imageAlt}
            loading="lazy"
          />
        </div>
        <figcaption className="photo-caption">
          <p className="greet">{site.welcome.greeting}</p>
        </figcaption>
      </figure>

      <section className="screen center welcome-note">
        <div className="inner">
          <p className="lead">{site.welcome.lead}</p>
          <p className="copy" style={{ marginBottom: 16 }}>
            {site.welcome.paragraphs[0]}
          </p>
          <p className="copy">{site.welcome.paragraphs[1]}</p>
        </div>
      </section>

      <Countdown label={site.countdown.label} />

      <nav className="screen center outline" id="outline" aria-label="Wedding outline">
        <div className="inner">
          <p className="section-kicker">{site.outline.kicker}</p>
          <h2>{site.outline.heading}</h2>
          <ol className="outline-list">
            {site.outline.items.map((item) => (
              <li key={item.num}>
                {item.href.startsWith('/') ? (
                  <Link
                    to={item.href}
                    onClick={() => openFromOutline(item.href)}
                  >
                    <span className="outline-num">{item.num}</span>
                    <span className="outline-label">{item.label}</span>
                    <ArrowUpRight size={16} className="outline-arrow" />
                  </Link>
                ) : (
                  <a
                    href={item.href}
                    onClick={(event) => openFromOutline(item.href, event)}
                  >
                    <span className="outline-num">{item.num}</span>
                    <span className="outline-label">{item.label}</span>
                    <ArrowUpRight size={16} className="outline-arrow" />
                  </a>
                )}
              </li>
            ))}
          </ol>
          <p className="outline-monogram">
            <span className="outline-monogram-names">
              George<span className="amp">&amp;</span>Victoria
            </span>
            <span className="outline-monogram-date">
              {site.outline.monogramDate}
            </span>
          </p>
        </div>
      </nav>

      {activeSection === 'journey' && (
        <>
          <figure className="captioned-photo" id="journey">
            <div className="photo-band">
              <img
                className="bg"
                src={site.photoBand.imageSrc}
                alt="George and Victoria together in kente"
                loading="lazy"
              />
            </div>
            <figcaption className="photo-caption">
              <p className="band-text">{site.photoBand.text}</p>
            </figcaption>
          </figure>

          <section className="screen story">
            <div className="inner">
              <h2>{site.journey.heading}</h2>
              {visibleChapters.map((chapter) => (
                <Chapter key={chapter.roman} chapter={chapter} />
              ))}
              <div className="story-more" hidden={!storyOpen} id="story-more">
                {hiddenChapters.map((chapter) => (
                  <Chapter key={chapter.roman} chapter={chapter} />
                ))}
                <blockquote className="verse">
                  <p>{site.journey.verse.text}</p>
                  <cite>{site.journey.verse.cite.toUpperCase()}</cite>
                </blockquote>
              </div>
              <div>
                <button
                  className="wedding-button"
                  type="button"
                  aria-expanded={storyOpen}
                  aria-controls="story-more"
                  onClick={() => setStoryOpen((v) => !v)}
                >
                  {storyOpen
                    ? site.journey.toggle.collapseLabel
                    : site.journey.toggle.expandLabel}
                </button>
              </div>
            </div>
          </section>

          <section className="screen center" id="throwback">
            <div className="inner">
              <h2>{site.throwback.heading}</h2>
              <div className="mosaic">
                {site.throwback.images.map((img) => (
                  <img key={img.src} src={img.src} alt={img.alt} loading="lazy" />
                ))}
              </div>
              <OutlineSectionNav
                section="journey"
                onOpen={openFromOutline}
                onBackToOutline={backToOutline}
              />
            </div>
          </section>
        </>
      )}

      {activeSection === 'details' && (
        <section className="screen" id="details">
          <div className="inner">
            <h2>{site.details.heading}</h2>
            <p>{site.details.date}</p>
            <div className="guest-calendar" aria-label="Add the wedding to your calendar">
              <p className="guest-label">
                <CalendarPlus /> {site.details.calendar.label}
              </p>
              <div className="guest-calendar-links">
                {site.details.calendar.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target={link.label === 'Apple Calendar' ? undefined : '_blank'}
                    rel={
                      link.label === 'Apple Calendar'
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    className="wedding-button-light"
                    download={
                      link.label === 'Apple Calendar'
                        ? 'geovic-wedding.ics'
                        : undefined
                    }
                  >
                    {link.label} <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
              <p className="guest-timezone">{site.details.eventWindow}</p>
            </div>

            <ol className="day">
              {site.details.timeline.map((item) => (
                <li key={item.title}>
                  <div>
                    <strong>{item.title}</strong>
                    {item.locationLines.map((line) => (
                      <span key={line}>
                        <br />
                        {line}
                      </span>
                    ))}
                    {item.mapLinks.length > 0 && (
                      <div
                        className="guest-map-links"
                        aria-label={`Directions to ${item.title.toLowerCase()}`}
                      >
                        {item.mapLinks.map((map) => (
                          <a
                            key={map.label}
                            href={map.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="guest-text-link"
                          >
                            <MapPin /> {map.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>{item.time}</div>
                </li>
              ))}
            </ol>

            <h3>{site.details.dressCodeHeading}</h3>
            <p>{site.details.dressCodeBody}</p>
            <p className="guest-palette-label">{site.details.paletteLabel}</p>
            <ul className="palette guest-palette">
              {site.details.paletteColors.map((color) => (
                <li key={color.name}>
                  <span className={`swatch ${color.swatchClass}`} />
                  {color.name}
                </li>
              ))}
            </ul>
            <p className="palette-avoid-note">{site.details.paletteReservedNote}</p>
            <OutlineSectionNav
              section="details"
              onOpen={openFromOutline}
              onBackToOutline={backToOutline}
            />
          </div>
        </section>
      )}

      {activeSection === 'stay' && (
        <section className="screen" id="stay">
          <div className="inner">
            <h2>{site.stay.heading}</h2>
            <p>{site.stay.parking}</p>
            {site.stay.introParagraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <h3>{site.stay.whereToStay.heading}</h3>
            {site.stay.whereToStay.paragraphs.map((p) => (
              <p key={p}>{boldHamburg(p)}</p>
            ))}
            <ul className="stay">
              {site.stay.whereToStay.hotels.map((hotel) => (
                <li key={hotel.name}>
                  <a href={hotel.url} rel="noopener noreferrer" target="_blank">
                    {hotel.name}
                  </a>
                </li>
              ))}
            </ul>
            <h3>{site.stay.airbnb.heading}</h3>
            <p>
              If you prefer the comfort of a home away from home, there are many
              Airbnb options throughout Lexington. For a convenient stay, we
              recommend searching in the{' '}
              <strong>Hamburg / East Lexington area</strong>.
            </p>
            <p>
              <a
                className="guest-text-link"
                href={site.stay.airbnb.exploreLink.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.stay.airbnb.exploreLink.label} <ArrowUpRight size={14} />
              </a>
            </p>
            {site.stay.outroParagraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}

            <div className="neighborhood">
              <h3>{site.stay.neighborhood.heading}</h3>
              <ul className="guest-places">
                {site.stay.neighborhood.places.map((place) => (
                  <li key={place.name}>
                    <div className="guest-place-title">
                      <PlaceIcon category={place.category} />
                      <span>{place.category}</span>
                    </div>
                    <h4>{place.name}</h4>
                    <p>{place.description}</p>
                    <p className="guest-place-address">{place.address}</p>
                    <div className="guest-place-links">
                      <a
                        href={place.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="guest-text-link"
                      >
                        Visit website <ArrowUpRight size={14} />
                      </a>
                      {place.mapLinks.map((map) => (
                        <a
                          key={map.label}
                          href={map.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="guest-text-link"
                        >
                          {map.label}
                        </a>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <OutlineSectionNav
              section="stay"
              onOpen={openFromOutline}
              onBackToOutline={backToOutline}
            />
          </div>
        </section>
      )}

      {activeSection === 'rsvp' && (
        <>
          <RsvpForm
            kicker={site.rsvp.kicker}
            heading={site.rsvp.heading}
            deadline={site.rsvp.deadline}
            submitButtonLabel={site.rsvp.submitButtonLabel}
            endpoint={site.rsvp.endpoint}
            localStorageKey={site.rsvp.localStorageKey}
            imageSrc={site.rsvp.imageSrc}
            imageAlt={site.rsvp.imageAlt}
          />
          <div className="screen">
            <div className="inner">
              <OutlineSectionNav
                section="rsvp"
                onOpen={openFromOutline}
                onBackToOutline={backToOutline}
              />
            </div>
          </div>
        </>
      )}

      {activeSection === 'gifts' && (
        <>
          <figure className="captioned-photo" id="gifts">
            <div className="photo-band gifts-band">
              <img
                className="bg"
                src={site.gifts.imageSrc}
                alt="George and Victoria embracing by a window in black and white"
                loading="lazy"
              />
            </div>
            <figcaption className="photo-caption gift-caption">
              <p className="caption-script">{site.gifts.captionScript}</p>
              <h2>{site.gifts.captionHeading}</h2>
            </figcaption>
          </figure>

          <section className="screen gifts">
            <div className="inner">
              {site.gifts.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="pay">
                <a href={site.gifts.zelle.telHref}>
                  <span className="who">Zelle</span>
                  <span>{site.gifts.zelle.name}</span>
                  <strong>{site.gifts.zelle.phone}</strong>
                </a>
                <a
                  href={site.gifts.cashApp.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <span className="who">Cash App</span>
                  <strong>{site.gifts.cashApp.handle}</strong>
                </a>
              </div>
              <OutlineSectionNav
                section="gifts"
                onOpen={openFromOutline}
                onBackToOutline={backToOutline}
              />
            </div>
          </section>

          <section className="screen center closing">
            <div className="inner">
              <p className="signoff">
                <span className="sign-names">
                  George<span className="amp">&amp;</span>Victoria
                </span>
                <span className="sign-date">{site.closing.date}</span>
              </p>
            </div>
          </section>
        </>
      )}
    </>
  )
}

type Chapter = (typeof site.journey.chapters)[number]

function Chapter({ chapter }: { chapter: Chapter }) {
  return (
    <>
      <h3 className="story-chapter">
        <span className="chapter-number" aria-hidden="true">
          {chapter.roman}
        </span>
        <span>{chapter.title}</span>
      </h3>
      {chapter.opening && <p className="story-opening">{chapter.opening}</p>}
      {chapter.voices.map((voice) => (
        <div key={voice.speaker + chapter.roman} className={`voice ${voice.speakerKey}`}>
          <h3 className="who">{voice.speaker}</h3>
          {voice.paragraphs.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>
      ))}
      {chapter.sharedClosing && (
        <p className="story-shared">{chapter.sharedClosing}</p>
      )}
    </>
  )
}
