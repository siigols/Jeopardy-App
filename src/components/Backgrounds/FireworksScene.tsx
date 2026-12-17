import { useMemo, type CSSProperties } from 'react'
import { FIREWORK_COLORS } from '../NewYear/newYear'
import styles from './FireworksScene.module.css'

const SPARKS = 16
const STARS = 26

/**
 * - 'sky' loops behind the board.
 * - 'question' loops behind an open question: a busier sky, layered under the
 *   question's text and buttons.
 * - 'pop' is a one-shot volley over the question when the answer is revealed.
 * - 'finale' is the dense midnight barrage over everything.
 */
export type FireworksVariant = 'sky' | 'question' | 'pop' | 'finale'

interface VariantConfig {
  count: number
  /** Burst heights are spread over this many vh below the top margin. */
  heightSpread: number
  minDuration: number
  durationSpread: number
  minRadius: number
  radiusSpread: number
  /** Looping scenes start mid-show; one-off shows launch within this many seconds. */
  launchWindow: number | null
  /** Plays once and stays hidden afterwards, instead of looping. */
  once: boolean
  /** Draws the night-sky wash and twinkling stars. */
  sky: boolean
  className: string
}

const VARIANTS: Record<FireworksVariant, VariantConfig> = {
  sky: {
    count: 9, heightSpread: 40, minDuration: 4.2, durationSpread: 2.6,
    minRadius: 70, radiusSpread: 80, launchWindow: null, once: false, sky: true, className: '',
  },
  question: {
    count: 12, heightSpread: 45, minDuration: 3.6, durationSpread: 2.4,
    minRadius: 80, radiusSpread: 100, launchWindow: null, once: false, sky: true, className: styles.behind,
  },
  pop: {
    count: 7, heightSpread: 45, minDuration: 2.2, durationSpread: 0.7,
    minRadius: 100, radiusSpread: 90, launchWindow: 0.8, once: true, sky: false, className: styles.over,
  },
  finale: {
    count: 22, heightSpread: 55, minDuration: 2.4, durationSpread: 1.2,
    minRadius: 110, radiusSpread: 120, launchWindow: 2.5, once: false, sky: false, className: styles.over,
  },
}

/** Deterministic 0..1 generator, so the sky never reshuffles mid-game. */
function rand(seed: number): number {
  let t = (seed + 0x6d2b79f5) >>> 0
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/**
 * New Year's Eve fireworks: rockets rise from the bottom edge and burst into
 * rings of sparks, optionally over a midnight wash with twinkling stars.
 * CSS-only animation; never takes pointer events.
 */
export default function FireworksScene({ variant = 'sky' }: { variant?: FireworksVariant }) {
  const config = VARIANTS[variant]

  const bursts = useMemo(() => {
    // Each variant draws from its own part of the sequence, so the question sky
    // doesn't mirror the board sky behind it.
    const base = Object.keys(VARIANTS).indexOf(variant) * 1000
    return Array.from({ length: config.count }, (_, i) => {
      const r = (k: number) => rand(base + i * 11 + k)
      // Spread the bursts across the width so they don't clump.
      const left = ((i + 0.15 + r(0) * 0.7) / config.count) * 100
      const top = 8 + r(1) * config.heightSpread
      const duration = config.minDuration + r(2) * config.durationSpread
      return {
        id: i,
        left: `${left}%`,
        top: `${top}vh`,
        rise: `${100 - top}vh`,
        color: FIREWORK_COLORS[(i + base) % FIREWORK_COLORS.length],
        radius: `${config.minRadius + r(3) * config.radiusSpread}px`,
        duration: `${duration.toFixed(2)}s`,
        delay:
          config.launchWindow === null
            ? `-${(r(4) * duration).toFixed(2)}s`
            : `${(r(4) * config.launchWindow).toFixed(2)}s`,
      }
    })
  }, [config, variant])

  const stars = useMemo(
    () =>
      Array.from({ length: STARS }, (_, i) => ({
        id: i,
        left: `${rand(i * 5 + 500) * 100}%`,
        top: `${rand(i * 5 + 501) * 70}%`,
        size: `${0.4 + rand(i * 5 + 502) * 0.7}rem`,
        delay: `-${(rand(i * 5 + 503) * 4).toFixed(2)}s`,
      })),
    []
  )

  return (
    <div className={`${styles.root} ${config.className} ${config.once ? styles.once : ''}`} aria-hidden>
      {config.sky && <div className={styles.wash} />}
      {config.sky &&
        stars.map(s => (
          <span
            key={s.id}
            className={styles.star}
            style={{ left: s.left, top: s.top, fontSize: s.size, animationDelay: s.delay }}
          >
            ✦
          </span>
        ))}
      {bursts.map(b => (
        <div
          key={b.id}
          className={styles.burst}
          style={
            {
              left: b.left,
              top: b.top,
              '--c': b.color,
              '--r': b.radius,
              '--rise': b.rise,
              '--dur': b.duration,
              '--delay': b.delay,
            } as CSSProperties
          }
        >
          <span className={styles.rocket} />
          <span className={styles.flash} />
          {Array.from({ length: SPARKS }, (_, s) => (
            <span key={s} className={styles.fall}>
              <span className={styles.spark} style={{ '--a': `${(360 / SPARKS) * s}deg` } as CSSProperties} />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
