import { mountDeck } from '../deck'
import coast from './coast.png'
import mint from './mint.png'
import orange from './orange.png'
import red from './red.png'
import './race.css'

const laps = ['rød kart.', 'vi kjører fort.', 'vi passerer mål.']
const distance = laps.join('').length

type Hooks = {
  onFirstUse?: (key: string) => void
  onRepeatedMiss?: (key: string) => void
  onFinish?: (result: { positions: number; firstTries: number }) => void
}

export function mount(root: HTMLElement, hooks: Hooks = {}) {
  const host = document.createElement('div')
  host.className = 'kart-dash'
  root.replaceChildren(host)
  const field = document.createElement('div')
  field.className = 'circuit'
  field.innerHTML = `
    <img src="${coast}" alt="" />
    <img class="orange" src="${orange}" alt="" />
    <img class="mint" src="${mint}" alt="" />
    <img class="driver" src="${red}" alt="Rød kart på kystveien" />
    <strong class="place"></strong><strong class="lap"></strong>
    <strong class="signal"></strong>`
  const driver = field.querySelector('img.driver')!
  const signal = field.querySelector('.signal')!
  const summary = document.createElement('p')
  summary.setAttribute('role', 'status')
  const seen = new Set<string>()
  let lap = 0, cursor = 0, positions = 0, attempts = 0, firstTries = 0, streak = 0
  let misses = 0, boosts = 0, clean = true
  let active = false
  let motion: Animation | undefined
  const deck = mountDeck(host, {
    content: field, name: 'Kartdash', tint: '#15386c', sound: 'kart-dash',
    howTo: 'Skriv hver runde med små bokstaver, med mellomrom og punktum. Rene ord gir boost. For sene taster teller som feil.',
    exact: { onShift: armed => field.classList.toggle('shifted', armed && positions < distance) },
    onKey: drive,
    onFocus: focused => {
      if (active && !focused) {
        if (positions < distance) motion?.cancel()
        deck.clearShift()
      }
      active = focused
    },
  })
  const screen = host.querySelector<HTMLElement>('.screen')!
  const pause = () => screen.blur()
  window.addEventListener('blur', pause)
  host.append(summary)

  function show() {
    const text = laps[lap]!
    deck.show(text, cursor, streak, positions, attempts)
    field.style.setProperty('--passed', String(positions / distance))
    field.querySelector('.place')!.textContent = positions < 14 ? '3rd' : positions < 30 ? '2nd' : '1st'
    field.querySelector('.lap')!.textContent = `Lap ${lap + 1}/3`
    const key = text[cursor]
    if (key && !seen.has(key)) {
      seen.add(key)
      hooks.onFirstUse?.(key)
    }
  }

  function drive(key: string) {
    if (!active || positions === distance) return
    const target = laps[lap]![cursor]!
    const hit = key === target
    attempts++
    deck.feedback(key, hit)
    let boost = false
    if (!hit) {
      streak = 0
      clean = false
      misses++
      signal.textContent = `Prøv ${target === ' ' ? 'mellomrom' : target === '.' ? 'punktum' : target}`
    } else {
      if (!misses) firstTries++
      misses = 0
      streak++
      positions++
      cursor++
      if (key === ' ' || key === '.') {
        boost = clean
        if (boost) boosts++
        clean = true
      }
      if (key === '.' && positions < distance) {
        lap++
        cursor = 0
      }
      signal.textContent = boost ? 'Boost +50' : `${positions * 10 + boosts * 50} poeng`
      // A clean word boosts; the final period always lands the race.
      if (boost || positions === distance) deck.payoff()
    }
    motion?.cancel()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const peak = !hit ? 'translateX(-12%) rotate(15deg)' : boost ? 'translateY(-10%) scale(.91)' : 'translateY(-3%)'
      motion = driver.animate([{}, { transform: peak, filter: boost ? 'drop-shadow(0 5px 5px cyan)' : 'none' }, {}],
        { duration: hit && !boost ? 160 : 420, easing: 'ease-out' })
    }
    show()
    if (misses === 2) hooks.onRepeatedMiss?.(target)
    if (positions === distance) {
      signal.textContent = 'Mål!'
      host.classList.add('finished')
      summary.textContent = `Alle 3 runder er fullført · ${firstTries}/${positions} første forsøk · ${boosts} boost · ${positions * 10 + boosts * 50} poeng`
      hooks.onFinish?.({ positions, firstTries })
    }
  }

  show()
  return () => {
    motion?.cancel()
    window.removeEventListener('blur', pause)
    active = false
    host.remove()
  }
}
