import { mountDeck } from '../deck'
import friends from './friends.svg?raw'
import './style.css'

const round = 'fjfjffjj'

type Hooks = {
  onFirstUse?: (key: string) => void
  onRepeatedMiss?: (key: string) => void
  onFinish?: (result: { positions: number; firstTries: number }) => void
}

export function mount(root: HTMLElement, hooks: Hooks = {}) {
  const game = document.createElement('section')
  game.className = 'balloon-bop'
  game.innerHTML = `
    <div class="bop-guide">
      <strong role="status"></strong>
      <span class="bop-count"></span>
    </div>
    <div class="bop-play"></div>
    <div class="bop-actions">
      <button type="button">Vis meg</button>
      <button type="button">Øv</button>
    </div>`
  root.replaceChildren(game)
  const cue = game.querySelector('strong')!
  const count = game.querySelector('.bop-count')!
  const action = game.querySelector('button')!
  const practice = game.querySelectorAll('button')[1]!
  const content = document.createElement('div')
  content.className = 'bop-room'
  content.setAttribute('aria-hidden', 'true')
  content.innerHTML = friends
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let hits = 0, attempts = 0, streak = 0, misses = 0, firstTries = 0
  let drill = ''
  let practiced = 0
  let active = true
  let press: Animation | undefined
  const deck = mountDeck(game.querySelector('.bop-play')!, {
    content, name: 'Ballongbop', tint: '#385876', onKey, sound: 'balloon-bop',
    howTo: 'Kjenn prikkene. Venstre pekefinger på F, høyre pekefinger på J. Skriv eller trykk den lysende tasten, og løft. Ingen Shift.',
    onFocus(focused) {
      if (hits === round.length && !drill) return
      for (const motion of game.getAnimations({ subtree: true })) {
        if (focused) motion.play()
        else motion.pause()
      }
    },
  })
  const screen = game.querySelector<HTMLElement>('.screen')!
  const target = () => drill[practiced] ?? round[hits] ?? ''

  function show(message = '') {
    const key = target()
    const prompt = key || round
    deck.show(prompt.toUpperCase(), key ? 0 : hits, streak, hits, attempts)
    count.textContent = drill ? `Øving · ${practiced}/2` : `${hits} / ${round.length} støt`
    const done = hits === round.length && !drill
    action.textContent = done ? 'Spill igjen' : 'Vis meg'
    practice.textContent = drill ? (hits === round.length ? 'Til resultatet' : 'Til spillet') : 'Øv'
    cue.textContent = done ? `Alle åtte opp · ${firstTries} av 8 på første forsøk.` :
      message || `${key === 'f' ? 'Venstre' : 'Høyre'} pekefinger · Trykk ${key.toUpperCase()}, og løft.`
  }

  function move(key: string, example = false, drop = false) {
    press?.cancel()
    for (const animation of content.getAnimations({ subtree: true })) animation.cancel()
    if (reduce.matches) return
    const balloon = content.querySelector(`.bop-${key}`)!
    const duration = example ? 1800 : 650
    const dx = key === 'f' ? -32 : 32
    balloon.animate([
      { transform: 'none' },
      { transform: `translate(${dx / 2}px, ${drop ? 86 : 40}px)`, offset: .42 },
      { transform: `translate(${dx / 2}px, ${key === 'f' ? -14 : -44}px)`, offset: .7 },
      { transform: 'none' },
    ], { duration, easing: 'ease-in-out' })
    content.querySelector('.bop-cat')!.animate([
      { transform: 'none' },
      { transform: `translate(${dx}px, ${drop ? 24 : -23}px)`, offset: .45 },
      { transform: 'none' },
    ], duration)
    if (example) press = deck.litCap()?.animate([
      { transform: 'none' }, { transform: 'translateY(5px)', fill: '#1671d0' }, { transform: 'none' },
    ], { delay: 400, duration: 800 })
  }

  function model() {
    screen.focus({ preventScroll: true })
    show()
    move(target(), true)
  }

  function onKey(input: string) {
    const key = target()
    if (!active || !key) return
    const correct = input === key
    deck.feedback(input, correct)
    if (drill) {
      if (correct) practiced++
      if (practiced === drill.length) drill = ''
      move(key, !correct, !correct)
      show()
      return
    }
    attempts++
    if (!correct) {
      misses++
      streak = 0
      move(key, misses >= 2, true)
      show(misses < 2 ? `Prøv ${key.toUpperCase()} igjen. Ballongen er trygg.` :
        `${key === 'f' ? 'Venstre' : 'Høyre'} pekefinger · Trykk ${key.toUpperCase()} eller velg Øv.`)
      if (misses === 2) hooks.onRepeatedMiss?.(key)
      return
    }
    if (!misses) firstTries++
    misses = 0
    hits++
    streak++
    move(key)
    show(target() === key ? `Løft, og trykk ${key.toUpperCase()} igjen.` : '')
    if (hits === 1) hooks.onFirstUse?.('j')
    if (hits === round.length) {
      deck.payoff()
      hooks.onFinish?.({ positions: hits, firstTries })
    }
  }

  action.onclick = () => {
    if (!target()) {
      hits = attempts = streak = misses = firstTries = 0
      hooks.onFirstUse?.('f')
    }
    model()
  }
  practice.onclick = () => {
    drill = drill ? '' : (target() || 'f').repeat(2)
    practiced = 0
    screen.focus({ preventScroll: true })
    show()
    if (drill) move(target(), true)
  }
  model()
  hooks.onFirstUse?.('f')
  return () => {
    active = false
    for (const animation of game.getAnimations({ subtree: true })) animation.cancel()
    game.remove()
  }
}
