import { route } from './route.ts'
import type { Level, LevelId } from './route.ts'

// One accepted position of a full round, in the order it was typed.
export type Mark = { target: string; first: boolean; late?: boolean }

export const skills = [
  { id: 'fj', name: 'F og J', rule: 'Skriv fj eller jf.', goal: 'Skriv f og deretter j uten en korrigering.' },
  { id: 'home', name: 'Hjemmerad', rule: 'Skriv seks ulike hjemmeradtaster etter hverandre. Ø og Æ teller.', goal: 'Skriv seks ulike hjemmeradtaster etter hverandre uten en korrigering.' },
  { id: 'rows', name: 'Radskift', rule: 'Skriv to nabobokstaver, én på hjemmeraden og én over eller under.', goal: 'Strekk deg fra hjemmeraden til neste bokstav uten en korrigering.' },
  { id: 'double', name: 'Doble bokstaver', rule: 'Skriv samme bokstav to ganger etter hverandre, og løft mellom trykkene.', goal: 'Løft og trykk en dobbel bokstav uten en korrigering.' },
  { id: 'words', name: 'Hele ord', rule: 'Skriv et helt ord med fire eller flere bokstaver. Bare ekte ord teller.', goal: 'Skriv ett helt ord med fire eller flere bokstaver uten en korrigering.' },
  { id: 'three', name: 'Tre rader', rule: 'Skriv fem bokstaver etter hverandre som bruker alle tre bokstavradene.', goal: 'Skriv fem bokstaver over alle tre radene uten en korrigering.' },
  { id: 'numbers', name: 'Tall', rule: 'Få to tallsiffer riktig på første forsøk hvor som helst i runden.', goal: 'Få to siffer riktig på første forsøk.' },
  { id: 'spaces', name: 'Mellomrom', rule: 'Skriv en bokstav, mellomrom og neste bokstav sammen.', goal: 'Bind sammen to ord med mellomrom uten en korrigering.' },
  { id: 'punctuation', name: 'Tegnsetting', rule: 'Skriv to tegn fra . , ! ? hvor som helst i runden.', goal: 'Få to tegn riktig på første forsøk.' },
  { id: 'capitals', name: 'Store bokstaver', rule: 'Få to store bokstaver riktig på første forsøk hvor som helst i runden.', goal: 'Få to store bokstaver riktig på første forsøk.' },
  { id: 'long', name: 'Lange linjer', rule: 'Skriv en hel oppgave med minst 15 tegn, med mellomrom og et avsluttende punktum, spørsmålstegn eller utropstegn.', goal: 'Skriv én hel lang linje uten en korrigering.' },
  { id: 'mixed', name: 'Blandet skriving', rule: 'I én oppgave: få minst én stor bokstav, ett siffer og det avsluttende tegnsettingsmerket riktig.', goal: 'I én linje: få en stor bokstav, et siffer og sluttmerket riktig på første forsøk.' },
] as const
export type SkillId = typeof skills[number]['id']
export const skillIds: readonly SkillId[] = skills.map(skill => skill.id)

const top = 'qwertyuiopå', home = 'asdfghjkløæ', bottom = 'zxcvbnm'
const row = (c: string) => [top, home, bottom].findIndex(letters => letters.includes(c.toLowerCase()))
const letter = (c: string | undefined) => !!c && /^[a-zæøå]$/i.test(c)
const capital = (c: string) => /^[A-ZÆØÅ]$/.test(c)
const digit = (c: string) => /^[0-9]$/.test(c)
const mark = (c: string | undefined) => !!c && '.?!'.includes(c)

// Invented spells and critter names are prompts, not words; letter drills such as vbnm never count.
const words = new Set(`sol frø ert mynte erter mus katt rev ulv rot blad pære regn torsk laks sild sei ørret
  vann jord ild rekke gå rød ring pakker med meg fem blå bøker og en seilbåt melk paier tangfries ikke salt
  slafs tygg plukk pump klekk kjører fort passerer mål vinden fly forbi toget takene gløder kraft lag vinner`.split(/\s+/))

type Span = [start: number, end: number]
// Spans are inclusive position ranges inside one prompt; a pattern never joins separate prompts.
function windows(prompt: string): Partial<Record<SkillId, Span[]>> {
  const found: Partial<Record<SkillId, Span[]>> = {}
  const add = (id: SkillId, start: number, end: number) => (found[id] ??= []).push([start, end])
  for (let i = 0; i < prompt.length; i++) {
    const [a, b, c] = [prompt[i]!, prompt[i + 1], prompt[i + 2]]
    if (b && (a + b === 'fj' || a + b === 'jf')) add('fj', i, i + 1)
    const six = prompt.slice(i, i + 6)
    if (six.length === 6 && [...six].every(key => 'asdfghjkløæ'.includes(key)) && new Set(six).size === 6) add('home', i, i + 5)
    if (letter(a) && letter(b)) {
      const rows = [row(a), row(b!)]
      if (rows.includes(1) && rows.some(r => r === 0 || r === 2)) add('rows', i, i + 1)
      if (a === b) add('double', i, i + 1)
    }
    const five = prompt.slice(i, i + 5)
    if (five.length === 5 && [...five].every(letter) && new Set([...five].map(row)).size === 3) add('three', i, i + 4)
    if (letter(a) && b === ' ' && letter(c)) add('spaces', i, i + 2)
  }
  for (const word of prompt.matchAll(/[a-zæøå]+/gi)) {
    if (word[0].length >= 4 && words.has(word[0].toLowerCase())) add('words', word.index, word.index + word[0].length - 1)
  }
  if (prompt.length >= 15 && mark(prompt.at(-1))) add('long', 0, prompt.length - 1)
  return found
}

const counted: [SkillId, (c: string) => boolean][] = [
  ['numbers', digit], ['punctuation', c => '.,!?'.includes(c)], ['capitals', capital],
]
const mixes = (prompt: string) => [...prompt].some(capital) && [...prompt].some(digit) && mark(prompt.at(-1))

// Which skills one full, first-try-annotated round shows, by authored prompt.
export function qualifying(level: Level, flags: boolean[][]): SkillId[] {
  const shown = new Set<SkillId>()
  const counts: Partial<Record<SkillId, number>> = {}
  level.prompts.forEach((prompt, p) => {
    const first = flags[p]!
    for (const [id, spans] of Object.entries(windows(prompt)) as [SkillId, Span[]][]) {
      if (spans.some(([start, end]) => first.slice(start, end + 1).every(Boolean))) shown.add(id)
    }
    for (const [id, test] of counted) {
      counts[id] = (counts[id] ?? 0) + [...prompt].filter((c, i) => test(c) && first[i]).length
    }
    if (mixes(prompt) && first.at(-1) && [...prompt].some((c, i) => capital(c) && first[i]) &&
        [...prompt].some((c, i) => digit(c) && first[i])) shown.add('mixed')
  })
  for (const [id] of counted) if (counts[id]! >= 2) shown.add(id)
  return skillIds.filter(id => shown.has(id))
}

export const eligible = (level: Level) => qualifying(level, level.prompts.map(prompt => [...prompt].map(() => true)))
export const opportunities = (id: SkillId) => route.filter(level => eligible(level).includes(id))

// Games can present prompts in another order. Every way the typed targets split into authored
// prompts must show a skill before it counts; an unmatched trace earns nothing.
export function evaluate(level: Level, marks: readonly Mark[]): SkillId[] {
  const placements: boolean[][][] = []
  const flags: boolean[][] = level.prompts.map(() => [])
  const used = level.prompts.map(() => false)
  function place(at: number) {
    if (placements.length > 64) return
    if (at === marks.length) {
      if (used.every(Boolean)) placements.push(flags.map(list => [...list]))
      return
    }
    level.prompts.forEach((prompt, p) => {
      if (used[p] || [...prompt].some((c, i) => marks[at + i]?.target !== c)) return
      used[p] = true
      flags[p] = marks.slice(at, at + prompt.length).map(item => item.first)
      place(at + prompt.length)
      used[p] = false
    })
  }
  place(0)
  if (!placements.length || placements.length > 64) return []
  const sets = placements.map(placement => qualifying(level, placement))
  return skillIds.filter(id => sets.every(set => set.includes(id)))
}

// Fewest missed positions that can leave no qualifying pattern. Interval stabbing by earliest end is exact.
export function minimumBreak(level: Level, id: SkillId) {
  const counter = counted.find(([skill]) => skill === id)
  if (counter) {
    const total = level.prompts.join('').split('').filter(counter[1]).length
    return total >= 2 ? total - 1 : 0
  }
  if (id === 'mixed') return level.prompts.filter(mixes).length
  let offset = 0
  const spans: Span[] = []
  for (const prompt of level.prompts) {
    for (const [start, end] of windows(prompt)[id] ?? []) spans.push([start + offset, end + offset])
    offset += prompt.length
  }
  spans.sort((a, b) => a[1] - b[1])
  let stabs = 0, last = -1
  for (const [start, end] of spans) if (start > last) { stabs++; last = end }
  return stabs
}

// A saved best only counts missed positions, so credit a skill only when no placement of them could break it.
export const guaranteed = (level: Level, firstTries: number) =>
  skillIds.filter(id => minimumBreak(level, id) > level.positions - firstTries)

export type Skills = Partial<Record<SkillId, LevelId[]>>

export function goalFor(saved: Skills, level: Level) {
  const open = eligible(level).filter(id => !saved[id]?.includes(level.id) && (saved[id]?.length ?? 0) < 2)
  const id = open.find(skill => saved[skill]?.length === 1) ?? open[0]
  return id && skills.find(skill => skill.id === id)!
}

// The next eligible game that can still add this skill, without skipping past a locked one.
export function nextOpportunity(saved: Skills, id: SkillId, open: (level: Level) => boolean, after?: Level) {
  const candidates = opportunities(id).filter(level => !saved[id]?.includes(level.id))
  const later = after ? candidates.filter(level => route.indexOf(level) > route.indexOf(after)) : candidates
  const pool = later.length ? later : candidates
  return { level: pool.find(open) ?? pool[0], open: !!pool.find(open) }
}

export function example(id: SkillId) {
  const level = opportunities(id)[0]!
  const prompt = level.prompts.find(text => windows(text)[id]?.length) ?? level.prompts.find(text =>
    qualifying({ ...level, prompts: [text] } as Level, [[...text].map(() => true)]).includes(id)) ?? level.prompts.join(' ')
  const span = windows(prompt)[id]?.[0]
  if (!span || id === 'long') return { level, text: prompt }
  // Show whole words around a letter pattern so the example reads as authored text.
  const [start, end] = ['three', 'spaces'].includes(id)
    ? [prompt.lastIndexOf(' ', span[0] - 1) + 1, (prompt.indexOf(' ', span[1] + 1) + 1 || prompt.length + 1) - 1]
    : [span[0], span[1] + 1]
  return { level, text: prompt.slice(start, end) }
}
