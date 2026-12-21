import type { CSSProperties } from 'react'
import type { EstimateQuizQuestion } from '../../types/game'
import { rankQuiz, type QuizTeam } from './estimateQuiz'
import type { QuizPublicState } from '../../types/socket-events'
import { nbNumber } from '../../utils/parseNumber'
import styles from './EstimateQuizDisplay.module.css'

interface Props {
  content: EstimateQuizQuestion
  /** Index of the question on screen, -1 before the first one. */
  current: number
  /** Live server state; null in preview mode, where no phones are connected. */
  state: QuizPublicState | null
  teams: QuizTeam[]
  revealed: boolean
}

const percent = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 1 })

export default function EstimateQuizDisplay({ content, current, state, teams, revealed }: Props) {
  if (revealed) {
    const answers = state?.answers ?? []
    const results = rankQuiz(content, answers, teams)
    const best = results[0]?.average
    return (
      <div className={styles.container}>
        <p className={styles.title}>{content.title || 'Spørrerunde'} – resultat</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Spørsmål</th>
                <th>Svar</th>
                {results.map(r => (
                  <th key={r.team.index} style={{ '--team-color': r.team.color } as CSSProperties} className={styles.teamHead}>
                    {r.team.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.questions.map((q, qi) => (
                <tr key={qi}>
                  <td className={styles.qCell}>{q.question}</td>
                  <td className={styles.correct}>{nbNumber.format(q.answer)}</td>
                  {results.map(r => {
                    const value = answers[r.team.index]?.[qi] ?? null
                    return (
                      <td key={r.team.index}>
                        <span className={styles.guess}>{value === null ? '–' : nbNumber.format(value)}</span>
                        <span className={styles.dev}>{percent.format(r.deviations[qi])} %</span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>Snittavvik</td>
                {results.map(r => (
                  <td key={r.team.index} className={r.average === best ? styles.winner : undefined}>
                    {r.average === best && '🏆 '}
                    {percent.format(r.average)} %
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    )
  }

  if (current < 0) {
    return (
      <div className={styles.container}>
        <p className={styles.kicker}>Spørrerunde</p>
        <p className={styles.title}>{content.title || 'Alle lag svarer på mobilen'}</p>
        <p className={styles.info}>
          {content.questions.length} spørsmål · svar med tall · lavest gjennomsnittlig avvik vinner
        </p>
      </div>
    )
  }

  const submitted = state?.submitted ?? []
  return (
    <div className={styles.container}>
      <p className={styles.kicker}>
        Spørsmål {current + 1} av {content.questions.length}
      </p>
      <p className={styles.question}>{content.questions[current]?.question}</p>
      {state && (
        <>
          <ul className={styles.teams}>
            {teams.map(team => (
              <li
                key={team.index}
                className={`${styles.team} ${submitted.includes(team.index) ? styles.teamDone : ''}`}
                style={{ '--team-color': team.color } as CSSProperties}
              >
                {submitted.includes(team.index) ? '✓ ' : ''}
                {team.name}
              </li>
            ))}
          </ul>
          <p className={styles.info}>
            {submitted.length} av {teams.length} lag har svart
          </p>
        </>
      )}
    </div>
  )
}
