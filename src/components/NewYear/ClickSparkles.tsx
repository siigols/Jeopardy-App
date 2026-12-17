import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FIREWORK_COLORS, prefersReducedMotion } from './newYear'
import styles from './NewYear.module.css'

const SPARKS = 12
const LIFETIME_MS = 900

interface Sparkle {
  id: number
  x: number
  y: number
  color: string
}

/**
 * Pops a tiny firework wherever the pointer goes down, anywhere on the screen.
 * Purely decorative: it listens on window, never takes pointer events itself and
 * stays off when reduced motion is requested.
 */
export default function ClickSparkles() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([])
  const nextId = useRef(0)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const timers = new Set<number>()

    function onPointerDown(e: PointerEvent) {
      const id = nextId.current++
      const color = FIREWORK_COLORS[id % FIREWORK_COLORS.length]
      setSparkles(prev => [...prev, { id, x: e.clientX, y: e.clientY, color }])
      const timer = window.setTimeout(() => {
        timers.delete(timer)
        setSparkles(prev => prev.filter(s => s.id !== id))
      }, LIFETIME_MS)
      timers.add(timer)
    }

    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      timers.forEach(t => window.clearTimeout(t))
    }
  }, [])

  return (
    <div className={styles.sparkleLayer} aria-hidden>
      {sparkles.map(s => (
        <span
          key={s.id}
          className={styles.sparkle}
          style={{ left: s.x, top: s.y, '--c': s.color } as CSSProperties}
        >
          <span className={styles.sparkleRing} />
          {Array.from({ length: SPARKS }, (_, i) => (
            <span
              key={i}
              className={styles.sparkleDot}
              style={{ '--a': `${(360 / SPARKS) * i + (s.id % 2) * 15}deg` } as CSSProperties}
            />
          ))}
        </span>
      ))}
    </div>
  )
}
