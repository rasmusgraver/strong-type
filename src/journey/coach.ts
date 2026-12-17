import { mountDeck } from '../deck'
import { baseKey, needsShift, fingerFor } from '../keyboard'
import type { Keys } from '../keyboard'
import { positionScore } from './progress.ts'
import { sound } from '../sound'
import { controls } from '../sound/cues'

const fingers = ['Venstre lillefinger', 'Venstre ringfinger', 'Venstre langfinger', 'Venstre pekefinger', 'Venstre tommel',
  'Høyre tommel', 'Høyre pekefinger', 'Høyre langfinger', 'Høyre ringfinger', 'Høyre lillefinger']
const home = 'ASDF  JKLØ'
export const label = (key: string) => key === ' ' ? 'Mellomrom' : key

export function movement(key: string) {
  const base = baseKey(key)
  const finger = fingerFor(base)
  const start = home[finger]
  const shift = needsShift(key) ? `Hold ${finger < 5 ? 'høyre' : 'venstre'} Shift. ` : ''
  const move = base === ' ' ? 'Tommel → Mellomrom' : `${fingers[finger]} · ${start === base.toUpperCase() ? 'trykk' : start + ' →'} ${base.toUpperCase()}`
  return `${shift}${move}. ${shift ? 'Slipp Shift.' : 'Løft mellom hvert trykk.'}`
}

export function demonstrate(node: HTMLElement, key: string) {
  const finger = fingerFor(baseKey(key))
  const steps = [key === ' ' ? 'Hvil tommelen' : `Start på ${home[finger]}`, movement(key), `Løft og prøv ${label(key)} igjen`]
  node.replaceChildren(...steps.map(text => {
    const step = document.createElement('span')
    step.textContent = text
    return step
  }))
}

type Lesson = { backdrop?: HTMLElement; onDone?: () => void; keys?: Keys }

export function practice(host: HTMLElement, groups: string[], exact: boolean, difficult = false, lesson: Lesson = {}) {
  const panel = document.createElement('div')
  panel.className = 'trail-lesson'
  const words = document.createElement('div')
  words.className = 'trail-words'
  if (lesson.backdrop) panel.append(lesson.backdrop)
  panel.append(words)
  let group = 0, cursor = 0, hits = 0, attempts = 0, streak = 0
  const score = positionScore()
  function show() {
    const text = groups[group]!
    const key = text[cursor]!
    const title = document.createElement('strong')
    title.textContent = difficult ? `To første forsøk · ${score.result().firstTries} av 2` : `Oppvarming ${group + 1} av ${groups.length}`
    const example = document.createElement('b')
    example.textContent = label(key)
    const cue = document.createElement('span')
    cue.textContent = movement(key)
    words.replaceChildren(title, example, cue)
    deck.show(text, cursor, streak, hits, attempts)
  }
  const deck = mountDeck(host, {
    name: 'Øving', content: panel, howTo: 'Prøv den lysende tasten eller hopp over øvingen. Ingen poeng eller tidsfrist.', keys: lesson.keys,
    exact: exact ? { onShift(active) {
      if (group < groups.length) {
        show()
        if (active) {
          const target = groups[group]![cursor]!
          words.lastElementChild!.textContent = needsShift(target) ? `Shift er på for ett trykk. Trykk ${target}.` : 'Trykk Shift igjen for å slå det av.'
        }
      }
    } } : undefined,
    onKey(character) {
      if (group === groups.length) return
      const text = groups[group]!
      const key = text[cursor]!
      const correct = character === key
      attempts++
      const help = score.attempt(correct)
      deck.feedback(character, correct)
      if (!correct) {
        streak = 0
        deck.show(text, cursor, streak, hits, attempts)
        if (help) demonstrate(words, key)
        else if (exact && key !== character && key === character.toLowerCase()) {
          words.lastElementChild!.textContent = 'For små bokstaver: slipp Shift og sjekk Caps Lock.'
        }
        return
      }
      hits++
      streak++
      if (++cursor === text.length) {
        cursor = 0
        if (!difficult || score.result().firstTries >= 2) group++
      }
      if (group < groups.length) show()
      else {
        const done = document.createElement('strong')
        done.className = 'trail-done'
        done.textContent = difficult ? 'To første forsøk. Godt gjort!' : 'Oppvarmingen er ferdig. Klar til å spille?'
        words.replaceChildren(done)
        deck.show(text, text.length, streak, hits, attempts)
        // One soft completion for the whole exercise, never a note per letter.
        sound.play(controls.warmed)
        lesson.onDone?.()
      }
    },
  })
  show()
  host.querySelector<HTMLElement>('.screen')!.focus({ preventScroll: true })
  return deck
}
