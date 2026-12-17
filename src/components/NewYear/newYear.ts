import type { GameTheme } from '../../types/game'

/** Firework colours: champagne gold, rose, ice blue, white, lime and violet. */
export const FIREWORK_COLORS = ['#ffd86b', '#ff6fb5', '#7fdfff', '#ffffff', '#b8ff6b', '#c59bff']

/** Id of the New Year's Eve colour preset in src/data/boardThemes.ts. */
export const NEW_YEAR_THEME_ID = 'nyttar'

/**
 * A board is in New Year party mode when it uses the Nyttår colours or the
 * fireworks scene. Party mode turns on the glitter styles, click sparkles and
 * the midnight countdown.
 */
export function isNewYearTheme(theme: GameTheme | undefined): boolean {
  return theme?.id === NEW_YEAR_THEME_ID || theme?.decorations === 'fyrverkeri'
}

/** True when the user asked the OS to keep animation to a minimum. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Local midnight that starts the coming year. */
export function nextNewYear(now: Date): Date {
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0)
}
