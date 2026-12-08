const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export interface ParsedDate {
  year: number
  month?: number
  day?: number
}

/** Accepts "2020", "2020-12" or "2020-12-10". */
export function parseDate(value: string): ParsedDate {
  const [y, m, d] = value.split('-')
  return {
    year: Number(y),
    month: m ? Number(m) : undefined,
    day: d ? Number(d) : undefined,
  }
}

export function yearOf(value: string): number {
  return parseDate(value).year
}

/** "10 December 2020", "December 2020" or "2020", depending on how precise the date is. */
export function formatDate(value: string): string {
  const { year, month, day } = parseDate(value)
  if (!month) return String(year)
  const name = MONTHS[month - 1] ?? ''
  return day ? `${day} ${name} ${year}` : `${name} ${year}`
}

export function formatMonthYear(value: string): string {
  const { year, month } = parseDate(value)
  if (!month) return String(year)
  return `${MONTHS[month - 1]} ${year}`
}

export function sortByDate<T extends { date: string }>(items: readonly T[]): T[] {
  const key = (s: string) => {
    const { year, month = 1, day = 1 } = parseDate(s)
    return year * 10000 + month * 100 + day
  }
  return items.slice().sort((a, b) => key(a.date) - key(b.date))
}

const ORDINALS = ['th', 'st', 'nd', 'rd']

export function ordinal(n: number): string {
  const v = n % 100
  return `${n}${ORDINALS[(v - 20) % 10] ?? ORDINALS[v] ?? ORDINALS[0]}`
}

/** The anniversary number closest to today, e.g. 6 for the sixth anniversary. */
export function anniversaryNumber(anniversary: string, now = new Date()): number {
  const { year, month = 1, day = 1 } = parseDate(anniversary)
  const start = Date.UTC(year, month - 1, day)
  const years = (now.getTime() - start) / (365.25 * 24 * 60 * 60 * 1000)
  return Math.max(1, Math.round(years))
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

export function numberWord(n: number): string {
  return WORDS[n] ?? String(n)
}
