import { estimateDeviation, type EstimateQuizQuestion } from '../../types/game'

export interface QuizTeam {
  index: number
  name: string
  color: string
}

export interface QuizResult {
  team: QuizTeam
  average: number
  deviations: number[]
}

/** Teams ranked by average percentage deviation, best first. */
export function rankQuiz(content: EstimateQuizQuestion, answers: (number | null)[][], teams: QuizTeam[]): QuizResult[] {
  return teams
    .map(team => {
      const deviations = content.questions.map((q, qi) => estimateDeviation(answers[team.index]?.[qi] ?? null, q.answer))
      const average = deviations.reduce((sum, d) => sum + d, 0) / Math.max(1, deviations.length)
      return { team, average, deviations }
    })
    .sort((a, b) => a.average - b.average)
}
