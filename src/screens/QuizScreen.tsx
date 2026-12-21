import { useId, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import type { QuizPublicState } from '../types/socket-events'
import { nbNumber, parseNumericInput } from '../utils/parseNumber'
import styles from './TiebreakScreen.module.css'

interface Props {
  teamName: string
  teamColor: string
  teamIndex: number
  state: QuizPublicState
  /** This team's locked answer to the current question, if any. */
  ownValue: number | null
  /** Resolves false when the server rejected the answer. */
  onSubmit: (value: number) => Promise<boolean>
}

/** The phone half of a Spørrerunde: every team types a number for the question on the TV. */
export default function QuizScreen({ teamName, teamColor, teamIndex, state, ownValue, onSubmit }: Props) {
  // Keyed on the question so moving to the next one empties the field.
  const key = `${state.id}:${state.current}`
  const [draft, setDraft] = useState({ key, text: '' })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fieldId = useId()

  const text = draft.key === key ? draft.text : ''
  const parsed = parseNumericInput(text)
  const bgStyle = { '--team-color': teamColor } as CSSProperties
  const hasSubmitted = state.submitted.includes(teamIndex)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (parsed === null || sending) return
    setSending(true)
    setError(null)
    const ok = await onSubmit(parsed)
    setSending(false)
    setError(ok ? null : 'Svaret ble ikke registrert. Prøv igjen.')
  }

  if (state.phase === 'revealed') {
    return (
      <div className={styles.page} style={bgStyle}>
        <p className={styles.teamLabel}>{teamName}</p>
        <div className={`${styles.badge} ${styles.badgeIdle}`}>📊</div>
        <p className={styles.statusText}>Spørrerunden er ferdig</p>
        <p className={styles.statusMuted}>Se storskjermen for resultatet</p>
      </div>
    )
  }

  if (state.current < 0 || state.question === null) {
    return (
      <div className={styles.page} style={bgStyle}>
        <p className={styles.teamLabel}>{teamName}</p>
        <div className={`${styles.badge} ${styles.badgeIdle}`}>👀</div>
        <p className={styles.statusText}>Spørrerunde! Vent på første spørsmål</p>
        <p className={styles.statusMuted}>{state.count} spørsmål · svar med tall</p>
      </div>
    )
  }

  const progressLabel = `Spørsmål ${state.current + 1} av ${state.count}`

  if (hasSubmitted) {
    return (
      <div className={styles.page} style={bgStyle}>
        <p className={styles.teamLabel}>{teamName}</p>
        <div className={`${styles.badge} ${styles.badgeLocked}`}>✓</div>
        <p className={styles.bigValue}>{ownValue === null ? '' : nbNumber.format(ownValue)}</p>
        <p className={styles.statusText}>Svaret er låst</p>
        <p className={styles.statusMuted}>{progressLabel} · vent på neste</p>
      </div>
    )
  }

  return (
    <form className={`${styles.page} ${styles.pageForm}`} style={bgStyle} onSubmit={handleSubmit}>
      <p className={styles.teamLabel}>{teamName}</p>
      <p className={styles.kicker}>{progressLabel}</p>
      <label className={styles.question} htmlFor={fieldId}>
        {state.question}
      </label>
      <input
        // Not type="number": iOS gives it a keypad with no comma.
        id={fieldId}
        ref={inputRef}
        className={styles.input}
        type="text"
        inputMode="decimal"
        enterKeyHint="done"
        autoComplete="off"
        placeholder="Tallet ditt"
        value={text}
        onChange={e => setDraft({ key, text: e.target.value })}
        onFocus={() => inputRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })}
      />
      <p className={styles.echo}>{parsed === null ? ' ' : nbNumber.format(parsed)}</p>
      <button className={styles.submitBtn} type="submit" disabled={parsed === null || sending}>
        {sending ? 'Sender…' : 'Lås inn svaret'}
      </button>
      {error && <p className={styles.error}>{error}</p>}
      <p className={styles.statusMuted}>
        {state.submitted.length} lag har svart
      </p>
    </form>
  )
}
