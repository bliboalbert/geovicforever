/** Soft-gate: later wedding content unlocks one outline item at a time. */

export const OUTLINE_SECTION_KEY = 'geovic-outline-section'
export const BRIDAL_UNLOCK_KEY = 'geovic-bridal-unlocked'

export const BRIDAL_PATH = '/bridalhtml-3a6a09d13fb4ee8e'

/** Hash targets that live past the public Celebration outline. */
export const GATED_HASHES = new Set([
  'journey',
  'throwback',
  'details',
  'stay',
  'rsvp',
  'gifts',
])

/**
 * Shareable deep links: open without a prior outline unlock
 * (e.g. invite texts pointing at RSVP or details).
 */
export const SHAREABLE_DEEP_LINKS = new Set(['rsvp', 'details'])

/** Outline destinations guests can open one-at-a-time. */
export type OutlineTarget =
  | 'journey'
  | 'details'
  | 'stay'
  | 'bridal'
  | 'rsvp'
  | 'gifts'

export type OutlineItem = {
  id: OutlineTarget
  num: string
  label: string
  href: string
}

export const OUTLINE_FLOW: OutlineItem[] = [
  { id: 'journey', num: '01', label: 'Our Story', href: '/journey' },
  { id: 'details', num: '02', label: 'Wedding Details', href: '/details' },
  { id: 'stay', num: '03', label: 'Where to Stay', href: '/stay' },
  {
    id: 'bridal',
    num: '04',
    label: 'The Wedding Party',
    href: BRIDAL_PATH,
  },
  { id: 'rsvp', num: '05', label: 'RSVP', href: '/rsvp' },
  { id: 'gifts', num: '06', label: 'Gift', href: '/gifts' },
]

/** In-memory fallbacks when sessionStorage is unavailable. */
let activeSectionInMemory: OutlineTarget | null = null
let bridalUnlockedInMemory = false

function readStorage(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // Private mode / blocked storage — memory flag still unlocks this tab.
  }
}

function clearStorage(key: string): void {
  try {
    sessionStorage.removeItem(key)
  } catch {
    // ignore
  }
}

function isOutlineTarget(value: string | null): value is OutlineTarget {
  return (
    value === 'journey' ||
    value === 'details' ||
    value === 'stay' ||
    value === 'bridal' ||
    value === 'rsvp' ||
    value === 'gifts'
  )
}

/** Currently revealed home-page outline section (not bridal). */
export function getActiveOutlineSection(): OutlineTarget | null {
  if (activeSectionInMemory) return activeSectionInMemory
  const stored = readStorage(OUTLINE_SECTION_KEY)
  return isOutlineTarget(stored) && stored !== 'bridal' ? stored : null
}

export function setActiveOutlineSection(section: OutlineTarget | null): void {
  if (section === 'bridal') {
    activeSectionInMemory = null
    clearStorage(OUTLINE_SECTION_KEY)
    unlockBridalAccess()
    return
  }

  activeSectionInMemory = section
  if (section) {
    writeStorage(OUTLINE_SECTION_KEY, section)
  } else {
    clearStorage(OUTLINE_SECTION_KEY)
  }
}

export function unlockBridalAccess(): void {
  bridalUnlockedInMemory = true
  writeStorage(BRIDAL_UNLOCK_KEY, '1')
}

export function isBridalUnlocked(): boolean {
  if (bridalUnlockedInMemory) return true
  return readStorage(BRIDAL_UNLOCK_KEY) === '1'
}

export function hashFromHref(href: string): string | null {
  const hashIndex = href.indexOf('#')
  if (hashIndex < 0) return null
  const hash = href.slice(hashIndex + 1).split('?')[0]
  return hash || null
}

function pathFromHref(href: string): string {
  const withoutHash = href.split('#')[0] ?? href
  const path = withoutHash.split('?')[0] ?? withoutHash
  if (!path) return '/'
  const trimmed = path.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

export function outlineTargetFromHref(href: string): OutlineTarget | null {
  if (href === BRIDAL_PATH || href.startsWith(`${BRIDAL_PATH}?`)) return 'bridal'
  if (href === '/bridal' || href.startsWith('/bridal?')) return 'bridal'

  const hash = hashFromHref(href)
  if (hash === 'throwback') return 'journey'
  if (hash && isOutlineTarget(hash)) return hash

  const path = pathFromHref(href)
  if (path === '/throwback' || path === '/journey') return 'journey'
  if (path === '/details') return 'details'
  if (path === '/stay') return 'stay'
  if (path === '/rsvp') return 'rsvp'
  if (path === '/gifts') return 'gifts'
  return null
}

export function isGatedHref(href: string): boolean {
  if (href === BRIDAL_PATH || href.startsWith(`${BRIDAL_PATH}?`)) return true
  if (href === '/bridal' || href.startsWith('/bridal?')) return true
  const hash = hashFromHref(href)
  if (hash != null && GATED_HASHES.has(hash)) return true
  return outlineTargetFromHref(href) != null && !hash
}

export function getOutlineItem(id: OutlineTarget): OutlineItem {
  return OUTLINE_FLOW.find((item) => item.id === id)!
}

export function getNextOutlineItem(
  id: OutlineTarget,
): OutlineItem | null {
  const index = OUTLINE_FLOW.findIndex((item) => item.id === id)
  if (index < 0 || index >= OUTLINE_FLOW.length - 1) return null
  return OUTLINE_FLOW[index + 1]
}
