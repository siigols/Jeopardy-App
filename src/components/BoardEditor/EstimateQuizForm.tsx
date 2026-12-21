import { useId } from 'react'
import { ESTIMATE_QUIZ_COUNT } from '../../types/game'
import { BFB_LABEL_MAX, TEXT_MAX, type EstimateQuizEditorItem, type EstimateQuizEditorTile } from './types'
import styles from './TileEditorModal.module.css'
import { Input } from '../ui'

interface Props {
  tile: EstimateQuizEditorTile
  onChange: (tile: EstimateQuizEditorTile) => void
}

/** Spørrerunde: numeric questions every team answers on its phone at the same time. */
export default function EstimateQuizForm({ tile, onChange }: Props) {
  const titleId = useId()

  function setQuestion(index: number, patch: Partial<EstimateQuizEditorItem>) {
    onChange({ ...tile, questions: tile.questions.map((q, i) => (i === index ? { ...q, ...patch } : q)) })
  }

  return (
    <div className={styles.body}>
      <p className={styles.note}>
        Verten viser de {ESTIMATE_QUIZ_COUNT} spørsmålene ett og ett på TV-en, og alle lag svarer samtidig
        på mobilen. Alle svar er tall. Etter siste spørsmål rangeres lagene etter gjennomsnittlig
        prosentvis avvik fra riktig svar, og verten gir rutas poeng til vinneren.
      </p>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={titleId}>
          Tema (valgfritt)
        </label>
        <Input
          id={titleId}
          className={styles.input}
          value={tile.title}
          maxLength={BFB_LABEL_MAX}
          placeholder="F.eks. «Hvor mange?»"
          onChange={e => onChange({ ...tile, title: e.target.value })}
        />
      </div>
      <div className={styles.rows}>
        {tile.questions.map((q, i) => (
          <div className={styles.row} key={i}>
            <span className={styles.rowLabel}>{`Spørsmål ${i + 1}`}</span>
            <Input
              className={styles.input}
              value={q.question}
              maxLength={TEXT_MAX}
              placeholder={`Spørsmål ${i + 1}`}
              aria-label={`Spørsmål ${i + 1}`}
              onChange={e => setQuestion(i, { question: e.target.value })}
            />
            <Input
              className={`${styles.input} ${styles.hlValue}`}
              value={q.answer}
              inputMode="decimal"
              placeholder="Svar"
              aria-label={`Spørsmål ${i + 1} svar`}
              onChange={e => setQuestion(i, { answer: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
