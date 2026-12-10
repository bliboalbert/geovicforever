/** Soft-gate key: later wedding sections unlock only via Order of Events outline. */
export const OUTLINE_UNLOCK_KEY = 'geovic-outline-unlocked'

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

/** In-memory fallback when sessionStorage is unavailable. */
let unlockedInMemory = false

export function isOutlineUnlocked(): boolean {
  if (unlockedInMemory) return true
  try {
    return sessionStorage.getItem(OUTLINE_UNLOCK_KEY) === '1'
  } catch {
    return false
  }
}

export function unlockOutlineAccess(): void {
  unlockedInMemory = true
  try {
    sessionStorage.setItem(OUTLINE_UNLOCK_KEY, '1')
  } catch {
    // Private mode / blocked storage — memory flag still unlocks this tab.
  }
}

export function hashFromHref(href: string): string | null {
  const hashIndex = href.indexOf('#')
  if (hashIndex < 0) return null
  const hash = href.slice(hashIndex + 1).split('?')[0]
  return hash || null
}

export function isGatedHref(href: string): boolean {
  if (href === BRIDAL_PATH || href.startsWith(`${BRIDAL_PATH}?`)) return true
  const hash = hashFromHref(href)
  return hash != null && GATED_HASHES.has(hash)
}
