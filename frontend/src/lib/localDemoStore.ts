const STUDENTS_KEY = 'school_demo_students_v1'
const TEACHERS_KEY = 'school_demo_teachers_v1'

export const DEMO_BRANCH_ID = '11111111-1111-4111-8111-111111111111'
export const DEMO_ACADEMIC_YEAR_ID = '22222222-2222-4222-8222-222222222222'

export function makeId(): string {
  return globalThis.crypto?.randomUUID?.() ??
    `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function readCollection<T>(key: string, seed: T[]): T[] {
  try {
    const saved = localStorage.getItem(key)
    if (saved) return JSON.parse(saved) as T[]
    localStorage.setItem(key, JSON.stringify(seed))
  } catch {
    return seed
  }
  return seed
}

export function writeCollection<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

export { STUDENTS_KEY, TEACHERS_KEY }
