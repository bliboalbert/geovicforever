import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import site from '../data/site.json'

type Scene = 'envelope' | 'opening' | 'intro' | 'couple' | 'details'

type Props = {
  onEnter: () => void
}

const INTRO_MS = 6000
const COUPLE_MS = 9000
const SEAL_FADE_MS = 280
const OPENING_MS = 1100
const ENTER_FADE_MS = 700

const PETAL_COUNT = 18
const PETAL_COUNT_MOBILE = 10

function FiligreeCorner() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path
        d="M8 8 C8 28 10 42 28 48 C18 40 14 28 14 14 C28 14 40 18 48 28 C42 10 28 8 8 8Z"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.85"
      />
      <path
        d="M8 8 L52 8 M8 8 L8 52"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="22" cy="22" r="2.2" fill="currentColor" opacity="0.9" />
      <circle cx="34" cy="14" r="1.3" fill="currentColor" opacity="0.75" />
      <circle cx="14" cy="34" r="1.3" fill="currentColor" opacity="0.75" />
      <path
        d="M40 12 C46 18 50 26 52 36"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
      <path
        d="M12 40 C18 46 26 50 36 52"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
    </svg>
  )
}

function usePetalCount() {
  const [count, setCount] = useState(PETAL_COUNT)

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 600px)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (reduce.matches) {
        setCount(0)
        return
      }
      setCount(narrow.matches ? PETAL_COUNT_MOBILE : PETAL_COUNT)
    }
    sync()
    narrow.addEventListener('change', sync)
    reduce.addEventListener('change', sync)
    return () => {
      narrow.removeEventListener('change', sync)
      reduce.removeEventListener('change', sync)
    }
  }, [])

  return count
}

export default function CoverPage({ onEnter }: Props) {
  const [scene, setScene] = useState<Scene>('envelope')
  const [sealGone, setSealGone] = useState(false)
  const [flapOpen, setFlapOpen] = useState(false)
  const [enterVisible, setEnterVisible] = useState(false)
  const openingLock = useRef(false)
  const petalCount = usePetalCount()

  useEffect(() => {
    if (scene === 'intro') {
      const id = window.setTimeout(() => setScene('couple'), INTRO_MS)
      return () => window.clearTimeout(id)
    }
    if (scene === 'couple') {
      const id = window.setTimeout(() => setScene('details'), COUPLE_MS)
      return () => window.clearTimeout(id)
    }
    if (scene === 'details') {
      const id = window.setTimeout(() => setEnterVisible(true), ENTER_FADE_MS)
      return () => window.clearTimeout(id)
    }
  }, [scene])

  useEffect(() => {
    if (scene !== 'opening') return
    const id = window.setTimeout(() => setScene('intro'), OPENING_MS)
    return () => window.clearTimeout(id)
  }, [scene])

  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
    }
    // Lock scroll without position:fixed on body — that pattern often blanks
    // position:fixed overlays on iOS Safari / Brave (WebKit).
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.overscrollBehavior = 'none'
    return () => {
      html.style.overflow = prev.htmlOverflow
      body.style.overflow = prev.bodyOverflow
      body.style.overscrollBehavior = prev.bodyOverscroll
    }
  }, [])

  function openEnvelope() {
    if (scene !== 'envelope' || openingLock.current) return
    openingLock.current = true
    setSealGone(true)
    window.setTimeout(() => {
      setFlapOpen(true)
      setScene('opening')
    }, SEAL_FADE_MS)
  }

  function onSealPointerUp(event: PointerEvent<HTMLButtonElement>) {
    // Prefer pointerup so iOS WebKit touch reliably opens (click alone can
    // miss after compositor / transform quirks on the seal).
    if (event.pointerType === 'mouse' && event.button !== 0) return
    openEnvelope()
  }

  const showPetals =
    petalCount > 0 &&
    (scene === 'intro' || scene === 'couple' || scene === 'details')
  const creamScene = scene === 'intro' || scene === 'details'
  const coupleScene = scene === 'couple'

  return (
    <div
      className={[
        'cover-page',
        `cover-scene-${scene}`,
        creamScene ? 'cover-cream' : '',
        coupleScene ? 'cover-couple-active' : '',
        scene === 'opening' ? 'cover-opening' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role="dialog"
      aria-modal="true"
      aria-label="Wedding cover"
    >
      <div className="cover-stage">
        {(scene === 'envelope' || scene === 'opening') && (
          <div className="cover-envelope" aria-hidden={scene === 'opening'}>
            <div className="cover-envelope-back" />
            <div className="cover-envelope-liner" />
            <div
              className={[
                'cover-envelope-flap',
                flapOpen ? 'is-open' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {/* clip-path on child — same-element clip-path + rotateX fails on iOS WebKit */}
              <div className="cover-envelope-flap-face" />
            </div>
            <div className="cover-envelope-front" />
            <button
              type="button"
              className={['cover-seal', sealGone ? 'is-gone' : '']
                .filter(Boolean)
                .join(' ')}
              onClick={openEnvelope}
              onPointerUp={onSealPointerUp}
              aria-label="Open invitation"
              disabled={scene !== 'envelope'}
            >
              <span className="cover-seal-ring" aria-hidden="true" />
              <span className="cover-seal-mono">
                G<span className="amp">&amp;</span>V
              </span>
            </button>
            {scene === 'envelope' && (
              <p className="cover-tap-hint">Tap the seal to open</p>
            )}
          </div>
        )}

        {(scene === 'intro' ||
          scene === 'couple' ||
          scene === 'details') && (
          <>
            <div
              className="cover-filigree cover-filigree-tl"
              aria-hidden="true"
            >
              <FiligreeCorner />
            </div>
            <div
              className="cover-filigree cover-filigree-tr"
              aria-hidden="true"
            >
              <FiligreeCorner />
            </div>
            <div
              className="cover-filigree cover-filigree-bl"
              aria-hidden="true"
            >
              <FiligreeCorner />
            </div>
            <div
              className="cover-filigree cover-filigree-br"
              aria-hidden="true"
            >
              <FiligreeCorner />
            </div>

            {coupleScene && (
              <div className="cover-couple-photo" aria-hidden="true">
                <img
                  src={site.hero.imageSrc}
                  alt=""
                  className="cover-couple-img"
                  decoding="async"
                />
                <div className="cover-couple-veil" />
              </div>
            )}

            {scene === 'intro' && (
              <div className="cover-copy cover-intro">
                <p className="cover-script cover-line-the">The</p>
                <p className="cover-line-beginning-row">
                  <span className="cover-serif cover-line-beginning">
                    BEGINNING
                  </span>{' '}
                  <span className="cover-script cover-line-of">of</span>
                </p>
                <p className="cover-script cover-line-forever">Forever</p>
                <p className="cover-serif cover-line-starts">STARTS HERE</p>
              </div>
            )}

            {scene === 'couple' && (
              <div className="cover-copy cover-names">
                <p className="cover-name">
                  George <span className="cover-amp">&amp;</span> Victoria
                </p>
                <p className="cover-hashtag">#GeoVicForever</p>
              </div>
            )}

            {scene === 'details' && (
              <div className="cover-copy cover-save">
                <p className="cover-serif cover-save-word">SAVE</p>
                <p className="cover-script cover-the">the</p>
                <p className="cover-serif cover-save-word">DATE</p>
                <p className="cover-serif cover-date">JUNE 19 2027</p>
                <p className="cover-script cover-follow">
                  Formal Invitation to Follow
                </p>
                <button
                  type="button"
                  className={[
                    'cover-enter',
                    enterVisible ? 'is-visible' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={onEnter}
                >
                  Enter
                </button>
              </div>
            )}
          </>
        )}

        {showPetals && (
          <div className="cover-petals" aria-hidden="true">
            {Array.from({ length: petalCount }, (_, i) => {
              const size = 12 + (i % 4) * 4
              return (
                <span
                  key={i}
                  className={`cover-petal cover-petal-${(i % 3) + 1} cover-petal-drift-${i % 5}`}
                  style={
                    {
                      // Real CSS longhands — iOS Safari drops `animation` shorthand
                      // when duration/delay come from custom properties, leaving
                      // duration 0s so petals never leave top:-8% (clipped).
                      left: `${4 + ((i * 37) % 92)}%`,
                      width: `${size}px`,
                      height: `${Math.round(size * 1.35)}px`,
                      animationDuration: `${7 + (i % 5)}s`,
                      animationDelay: `${(i * 0.45) % 6}s`,
                    } as CSSProperties
                  }
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
