import { useSyncExternalStore } from 'react'
import { site } from '@/config/site'

/**
 * Everything she has done so far, saved on her phone (localStorage) so she can come back later.
 * Nothing is sent anywhere.
 */

export interface AnswerRecord {
  wrong: string[]
  solved: boolean
  firstTry: boolean
}

export interface GameRecord {
  /** Index of the question she is on. */
  index: number
  answers: Record<string, AnswerRecord>
  done: boolean
  /** Order-up game: her current ordering of event ids, and how many times she has checked. */
  order?: string[]
  checks?: number
}

export interface Progress {
  v: 1
  /** Furthest chapter index she has reached. */
  maxChapter: number
  games: Record<string, GameRecord>
  /** Games she has finished at least once. Replaying a game never takes this away. */
  completed: string[]
  seenMemories: string[]
  openedLetters: string[]
  seenJokes: string[]
  reasonsSeen: number
  bucketPicks: string[]
  /** Set with ?preview in the address bar so you can look around without playing. */
  unlockAll: boolean
}

const KEY = 'our-little-universe:v1'

const initial: Progress = {
  v: 1,
  maxChapter: 0,
  games: {},
  completed: [],
  seenMemories: [],
  openedLetters: [],
  seenJokes: [],
  reasonsSeen: 0,
  bucketPicks: [],
  unlockAll: false,
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0

function cleanGame(value: unknown): GameRecord | null {
  if (!isRecord(value)) return null
  const answers: Record<string, AnswerRecord> = {}
  if (isRecord(value.answers)) {
    for (const [id, entry] of Object.entries(value.answers)) {
      if (!isRecord(entry)) continue
      answers[id] = { wrong: strings(entry.wrong), solved: entry.solved === true, firstTry: entry.firstTry === true }
    }
  }
  return {
    index: count(value.index),
    answers,
    done: value.done === true,
    order: Array.isArray(value.order) ? strings(value.order) : undefined,
    checks: typeof value.checks === 'number' ? count(value.checks) : undefined,
  }
}

/** Turns whatever is in storage (older, partial or hand-edited) into progress the app can safely use. */
function parse(raw: string | null): Progress {
  if (!raw) return initial
  try {
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data) || data.v !== 1) return initial
    const games: Record<string, GameRecord> = {}
    if (isRecord(data.games)) {
      for (const [id, value] of Object.entries(data.games)) {
        const game = cleanGame(value)
        if (game) games[id] = game
      }
    }
    const finished = Object.entries(games)
      .filter(([, game]) => game.done)
      .map(([id]) => id)
    return {
      v: 1,
      maxChapter: count(data.maxChapter),
      games,
      completed: [...new Set([...strings(data.completed), ...finished])],
      seenMemories: strings(data.seenMemories),
      openedLetters: strings(data.openedLetters),
      seenJokes: strings(data.seenJokes),
      reasonsSeen: count(data.reasonsSeen),
      bucketPicks: strings(data.bucketPicks),
      unlockAll: data.unlockAll === true,
    }
  } catch {
    return initial
  }
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** The text we last read or wrote, so we can tell when another tab has changed it. */
let lastRaw: string | null = readStorage()
let state: Progress = parse(lastRaw)
let saveFailed = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function persist() {
  const raw = JSON.stringify(state)
  try {
    localStorage.setItem(KEY, raw)
    lastRaw = raw
    saveFailed = false
  } catch {
    // Private browsing or a full disk can refuse storage; the visit still works, so tell her (see SaveNotice).
    saveFailed = true
  }
}

/** Picks up progress saved by another tab, so two open tabs never overwrite each other. */
function refresh(): boolean {
  const raw = readStorage()
  if (raw === null || raw === lastRaw) return false
  lastRaw = raw
  state = parse(raw)
  return true
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if ((event.key === KEY || event.key === null) && refresh()) notify()
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && refresh()) notify()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getProgress(): Progress {
  return state
}

export function updateProgress(update: (current: Progress) => Progress): void {
  const refreshed = refresh()
  const next = update(state)
  if (next === state) {
    if (refreshed) notify()
    return
  }
  state = next
  persist()
  notify()
}

/** Clears saved progress. The menu keeps ?preview mode on; `?reset` in the address bar clears it too. */
export function resetProgress(keepPreview = true): void {
  const unlockAll = keepPreview && state.unlockAll
  state = { ...initial, unlockAll }
  persist()
  notify()
}

/** Selectors must return primitives or existing references (never freshly built objects). */
export function useProgress<T>(select: (progress: Progress) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(initial),
  )
}

/** True when the browser refused to save her progress (so a note can say so). */
export function usePersistFailed(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => saveFailed,
    () => false,
  )
}

export function updateGame(id: string, update: (game: GameRecord) => GameRecord): void {
  updateProgress((p) => {
    const current = p.games[id] ?? { index: 0, answers: {}, done: false }
    const next = update(current)
    const completed = next.done && !p.completed.includes(id) ? [...p.completed, id] : p.completed
    return { ...p, games: { ...p.games, [id]: next }, completed }
  })
}

export function resetGame(id: string): void {
  updateProgress((p) => {
    const rest = { ...p.games }
    delete rest[id]
    return { ...p, games: rest }
  })
}

export function markChapterReached(index: number): void {
  updateProgress((p) => (index > p.maxChapter ? { ...p, maxChapter: index } : p))
}

export function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}

export function addToList(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id]
}

/** Finished at least once. Replaying a game (which clears its current round) does not undo this. */
export function isGameCompleted(p: Progress, id: string): boolean {
  return p.completed.includes(id) || p.games[id]?.done === true
}

export function isFinaleUnlocked(p: Progress): boolean {
  return p.unlockAll || site.finaleRequires.every((id) => isGameCompleted(p, id))
}

export function requiredDoneCount(p: Progress): number {
  return site.finaleRequires.filter((id) => isGameCompleted(p, id)).length
}
