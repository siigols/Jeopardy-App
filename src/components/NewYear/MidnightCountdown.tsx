import { useEffect, useRef, useState } from 'react'
import { useSound } from 'react-sounds'
import FireworksScene from '../Backgrounds/FireworksScene'
import { nextNewYear } from './newYear'
import styles from './NewYear.module.css'

const FINALE_MS = 7000

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** "12d 04t" while far off, "03:12:09" on the last day. */
function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  if (days > 0) return `${days}d ${pad(hours)}t`
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

/**
 * Top-bar chip counting down to local midnight on New Year's Eve. When the clock
 * strikes twelve it sets off a full-screen fireworks finale; the host can also
 * click the chip to fire one at any time (a cheer for a big answer, or a manual
 * countdown if the party clock is off).
 */
export default function MidnightCountdown() {
  const [now, setNow] = useState(() => new Date())
  // `run` changes on every launch so a second click restarts the show.
  const [finale, setFinale] = useState<{ year: number; run: number } | null>(null)
  const { play: playChime } = useSound('ui/success_chime')
  // Kept in a ref so the clock interval isn't torn down if `play` changes identity.
  const chime = useRef(playChime)
  useEffect(() => {
    chime.current = playChime
  }, [playChime])

  function fireFinale(year: number) {
    setFinale({ year, run: Date.now() })
    chime.current()
  }

  useEffect(() => {
    let target = nextNewYear(new Date())
    const timer = window.setInterval(() => {
      const current = new Date()
      setNow(current)
      if (current >= target) {
        const year = target.getFullYear()
        target = nextNewYear(current)
        setFinale({ year, run: current.getTime() })
        chime.current()
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (finale === null) return
    const timer = window.setTimeout(() => setFinale(null), FINALE_MS)
    return () => window.clearTimeout(timer)
  }, [finale])

  const target = nextNewYear(now)
  const remaining = target.getTime() - now.getTime()
  const lastMinute = remaining <= 60_000
  const nextYear = target.getFullYear()

  return (
    <>
      <button
        type="button"
        className={`${styles.countdown} ${lastMinute ? styles.countdownFinal : ''}`}
        onClick={() => fireFinale(nextYear)}
        title={`Nedtelling til ${nextYear}. Klikk for fyrverkeri!`}
        aria-label={`${formatRemaining(remaining)} til ${nextYear}. Fyr av fyrverkeri`}
      >
        <span aria-hidden>🎆</span>
        <span className={styles.countdownTime}>{formatRemaining(remaining)}</span>
        <span className={styles.countdownYear}>{nextYear}</span>
      </button>

      {finale !== null && (
        <div key={finale.run}>
          <FireworksScene variant="finale" />
          <div className={styles.finaleBanner} role="status">
            <span className={styles.finaleHello}>🥂 Godt nytt år! 🥂</span>
            <span className={styles.finaleYear}>{finale.year}</span>
          </div>
        </div>
      )}
    </>
  )
}
