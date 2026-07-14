export type HabitId = 'kegel' | 'core' | 'chin' | 'calf' | 'balance'

export interface HabitDetail {
  intro: string
  steps: string[]
  feeling: string
  warning: string
}

export interface HabitDefinition {
  id: HabitId
  name: string
  scene: string
  unit: string
  goal: number
  step: number
  summary: string
  detail: HabitDetail
}

export interface DailyRecord {
  date: string
  values: Partial<Record<HabitId, number>>
  note: string
  updatedAt: number
}
