import { mountDeck } from '../deck'
import { codes, CrewRun, positions } from './run'
import { panel } from './panel'
import './style.css'

type Hooks = {
  onFirstUse?: (key: string) => void
  onRepeatedMiss?: (key: string) => void
  onFinish?: (result: { positions: number; firstTries: number }) => void
}

const reaches: Record<string, string> = {
  '1': 'Venstre lillefinger fra A', '3': 'Venstre langfinger fra D',
  '5': 'Venstre pekefinger fra F', '6': 'Høyre pekefinger fra J',
  '8': 'Høyre langfinger fra K', '0': 'Høyre lillefinger fra Ø',
  '4': 'Venstre pekefinger fra F', '7': 'Høyre pekefinger fra J',
  '2': 'Venstre ringfinger fra S', '9': 'Høyre ringfinger fra L',
  '-': 'Høyre lillefinger, rett til høyre for 0',
}

function lesson(run: CrewRun) {
  if (run.finished) return `Alle ledninger er koblet · ${run.firstTries} av ${positions} riktig på første forsøk`
  const key = run.key!
  if (run.misses >= 2) return `Ta det sakte. ${reaches[key]}. Finn ${key}, og trykk én gang.`
  if (run.misses) return `Prøv ${key} igjen · ${reaches[key]}`
  if (run.index === 4 && run.cursor <= 2) return `Trykk ${key} · Bindestrek (-) er rett til høyre for 0. Ingen Shift.`
  return `${reaches[key]} → ${key}`
}

export function mount(root: HTMLElement, hooks: Hooks = {}) {
  const wrapper = document.createElement('div')
  wrapper.className = 'crew-tasks'
  const coach = document.createElement('div')
  coach.className = 'crew-coach'
  coach.setAttribute('role', 'status')
  const stage = document.createElement('div')
  const replay = document.createElement('button')
  replay.type = 'button'
  replay.textContent = 'Spill igjen'
  wrapper.append(coach, stage, replay)
  root.append(wrapper)
  let active = true

  function start() {
    const run = new CrewRun()
    const content = document.createElement('div')
    content.className = 'crew-panel'
    const deck = mountDeck(stage, {
      name: 'Mannskapskoder', tint: '#30293e', content, sound: 'crew-tasks',
      howTo: 'Skriv den lysende tasten eller trykk på den. Fullfør alle seks kodene for å koble ledningene.',
      onKey(key) {
        if (!active || !content.isConnected) return
        const index = run.index
        const correct = run.press(key)
        if (correct === undefined) return
        deck.feedback(key, correct)
        if (run.finished || run.index !== index) deck.payoff()
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
          for (const animation of stage.getAnimations({ subtree: true })) animation.cancel()
        }
        render()
        if (run.finished) hooks.onFinish?.({ positions, firstTries: run.firstTries })
        else if (!correct && run.misses === 2) hooks.onRepeatedMiss?.(run.key!)
        else if (correct) firstUse()
      },
    })
    const screen = stage.querySelector<HTMLElement>('.screen')!
    function firstUse() {
      if (run.index < 3) hooks.onFirstUse?.(run.key!)
      if (run.cursor === 0 && run.index >= 4) hooks.onFirstUse?.(run.index === 4 ? '-' : '/')
    }
    function render() {
      content.innerHTML = panel(run)
      deck.show(run.code, run.cursor, run.streak, run.hits, run.attempts)
      coach.textContent = `${run.finished ? 'Mannskapet er klart' : `Kode ${run.index + 1} av ${codes.length}`} · ${lesson(run)}`
      wrapper.classList.toggle('complete', run.finished)
      replay.hidden = !run.finished || !!hooks.onFinish
    }
    render()
    screen.focus({ preventScroll: true })
    firstUse()
  }
  replay.onclick = start
  start()
  return () => {
    active = false
    replay.onclick = null
    wrapper.remove()
  }
}
