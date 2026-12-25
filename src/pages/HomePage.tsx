import { Link, useLocation, useNavigate } from 'react-router-dom'
import site from '../data/site.json'
import SiteHeader from '../components/SiteHeader'
import Countdown from '../components/Countdown'
import RsvpForm from '../components/RsvpForm'
import OutlineSectionNav from '../components/OutlineSectionNav'
import BgImage from '../components/BgImage'
import {
  ArrowUpRight,
  CalendarPlus,
  MapPin,
} from '../components/Icons'
import { useEffect, useState, type MouseEvent } from 'react'
import {
  GATED_HASHES,
  SHAREABLE_DEEP_LINKS,
  getActiveOutlineSection,
  outlineTargetFromHref,
  setActiveOutlineSection,
  type OutlineTarget,
} from '../lib/outlineAccess'
import { homeSectionFromLocation } from '../lib/shareMeta'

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

function sectionTarget(section: string): OutlineTarget | null {
  if (!section) return null
  return outlineTargetFromHref(
    `/${section === 'throwback' ? 'journey' : section}`,
  )
}

function initialActiveSection(): OutlineTarget | null {
  const section = homeSectionFromLocation(
    window.location.pathname,
    window.location.hash,
  )
  const target = sectionTarget(section)
  if (!target) return null
  if (SHAREABLE_DEEP_LINKS.has(section) || SHAREABLE_DEEP_LINKS.has(target)) {
    setActiveOutlineSection(target)
    return target
  }
  const allowed = getActiveOutlineSection()
  return allowed === target ? target : null
}

export default function HomePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [storyOpen, setStoryOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<OutlineTarget | null>(
    initialActiveSection,
  )
  const [pendingHash, setPendingHash] = useState<string | null>(null)
  const visibleChapters = site.journey.chapters.filter((c) => !c.inStoryMore)
  const hiddenChapters = site.journey.chapters.filter((c) => c.inStoryMore)

  useEffect(() => {
    const hash = location.hash.replace(/^#/, '')
    const hashPaths: Record<string, string> = {
      home: '/',
      welcome: '/welcome',
      outline: '/outline',
      journey: '/journey',
      throwback: '/journey',
      details: '/details',
      stay: '/stay',
      rsvp: '/rsvp',
      gifts: '/gifts',
    }
    if (hash && hashPaths[hash]) {
      navigate(hashPaths[hash], { replace: true })
      return
    }

    const section = homeSectionFromLocation(location.pathname, location.hash)

    if (section && GATED_HASHES.has(section)) {
      const target = sectionTarget(section)
      if (!target) {
        setActiveOutlineSection(null)
        setActiveSection(null)
        navigate('/outline', { replace: true })
        setPendingHash('outline')
        return
      }

      // Allowlisted share targets open without a prior outline unlock.
      if (SHAREABLE_DEEP_LINKS.has(section) || SHAREABLE_DEEP_LINKS.has(target)) {
        setActiveOutlineSection(target)
        setActiveSection(target)
        setPendingHash(section)
        return
      }

      const allowed = getActiveOutlineSection()
      if (allowed !== target) {
        setActiveOutlineSection(null)
        setActiveSection(null)
        navigate('/outline', { replace: true })
        setPendingHash('outline')
        return
      }
      setActiveSection(target)
      setPendingHash(section)
      return
    }

    // Public pages (or bare /) close any revealed gated section.
    if (
      !section ||
      section === 'outline' ||
      section === 'welcome' ||
      section === 'home'
    ) {
      setActiveOutlineSection(null)
      setActiveSection(null)
      if (section) setPendingHash(section)
    }
  }, [location.pathname, location.hash, navigate])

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
    navigate(id ? `/${id === 'home' ? '' : id}` : '/')
    setPendingHash(id)
  }

  function backToOutline(event?: MouseEvent) {
    event?.preventDefault()
    setActiveOutlineSection(null)
    setActiveSection(null)
    navigate('/outline')
    setPendingHash('outline')
  }

  return (
    <>
      <SiteHeader />

      <section className="screen center hero" id="home">
        <BgImage
          className="bg"
          src={site.hero.imageSrc}
          webpSrc={site.hero.imageWebpSrc}
          alt={site.hero.imageAlt}
          width={1080}
          height={1604}
        />
        <div className="veil" aria-hidden="true" />
        <div className="inner">
          <h1 className="names">
            <span className="name-line">
              George <span className="amp">&amp;</span> Victoria
            </span>
            <span className="hero-hashtag">#GeoVicForever</span>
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
          <BgImage
            className="bg"
            src={site.welcome.imageSrc}
            webpSrc={site.welcome.imageWebpSrc}
            alt={site.welcome.imageAlt}
            loading="lazy"
            width={1066}
            height={1600}
          />
        </div>
        <figcaption className="photo-caption">
          <p className="greet">{site.welcome.greeting}</p>
        </figcaption>
      </figure>

      <section className="screen center welcome-note">
        <div className="inner">
          <p className="lead">{site.welcome.lead}</p>
          {site.welcome.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="copy"
              style={
                index < site.welcome.paragraphs.length - 1
                  ? { marginBottom: 16 }
                  : undefined
              }
            >
              {paragraph}
            </p>
          ))}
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
              <BgImage
                className="bg"
                src={site.photoBand.imageSrc}
                webpSrc={site.photoBand.imageWebpSrc}
                alt="George and Victoria together in kente"
                loading="lazy"
                width={1200}
                height={1204}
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
            {site.stay.airbnb.paragraphs.slice(0, 1).map((p) => (
              <p key={p}>{boldHamburg(p)}</p>
            ))}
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
            {site.stay.airbnb.paragraphs.slice(1).map((p) => (
              <p key={p}>{p}</p>
            ))}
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
            imageWebpSrc={site.rsvp.imageWebpSrc}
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
              <BgImage
                className="bg"
                src={site.gifts.imageSrc}
                webpSrc={site.gifts.imageWebpSrc}
                alt="George and Victoria embracing by a window in black and white"
                loading="lazy"
                width={1066}
                height={1600}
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
