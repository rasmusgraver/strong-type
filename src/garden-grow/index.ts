import { mountDeck } from '../deck'
import './style.css'

const seeds = ['sol', 'frø', 'erter', 'mynte', 'så frø']
const fingers: Record<string, string> = {
  s: 'venstre ringfinger', u: 'høyre pekefinger', n: 'høyre pekefinger', e: 'venstre langfinger',
  d: 'venstre langfinger', p: 'høyre lillefinger', a: 'venstre lillefinger', m: 'høyre pekefinger',
  i: 'høyre langfinger', t: 'venstre pekefinger', ' ': 'høyre tommel', o: 'høyre ringfinger',
}

type Hooks = {
  onCue?: (key: string) => void
  onRepeatedMiss?: (key: string) => void
  onFinish?: (result: { positions: number; firstTries: number }) => void
}

export function mount(root: HTMLElement, hooks: Hooks = {}) {
  const scene = document.createElement('div')
  scene.className = 'garden-grow'
  scene.innerHTML = `
    <div class="crop"></div>
    <svg viewBox="0 0 750 260" aria-hidden="true">
      <path d="M389 136 Q414 128 434 188" fill="none" stroke="#90eeff" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 11"/>
      <path d="M392 138 Q411 137 430 188" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/>
    </svg>
    <header><span></span><strong></strong><span></span></header>`
  const crop = scene.querySelector<HTMLElement>('.crop')!
  const count = scene.querySelector('span')!
  const word = scene.querySelector('strong')!
  const drops = scene.querySelector('span:last-child')!
  const actions = document.createElement('div')
  actions.className = 'garden-actions'
  actions.innerHTML = `<button type="button">Øv på glemte frø</button><button type="button">Spill hagen igjen</button>`
  const [practice, replay] = actions.querySelectorAll('button')
  const missed = new Set<string>()
  let words = seeds
  let index = 0, cursor = 0, errors = 0
  let hits = 0, attempts = 0, firstTries = 0, streak = 0
  let active = true
  const deck = mountDeck(root, {
    name: 'Hagevekst', tint: '#234339', content: scene, onKey, sound: 'garden-grow',
    howTo: 'Skriv ordet eller trykk de lysende tastene for å vekke hvert frø. Ta deg tid.',
  })
  const guide = root.querySelector<HTMLElement>('.how-to')!
  guide.setAttribute('role', 'status')
  guide.after(actions)
  const screen = scene.parentElement!
  const water = scene.querySelector('svg')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  let demonstration: Animation | undefined

  function show() {
    const done = index === words.length
    const current = words[index] ?? words.at(-1)!
    const position = done ? current.length : cursor
    const key = current[position]
    const drill = words !== seeds
    screen.classList.toggle('garden-done', done)
    actions.hidden = !done
    practice!.hidden = !missed.size
    count.textContent = `${drill ? 'Øving' : 'Frø'} ${Math.min(index + 1, words.length)}/${words.length}`
    word.textContent = done ? 'Alt har vokst!' : current
    drops.textContent = `Vann ${position}/${current.length}`
    crop.style.backgroundPositionX = `${seeds.indexOf(current) * 25}%`
    crop.style.scale = String(.42 + .97 * position / current.length)
    demonstration?.cancel()
    deck.show(current, position, streak, hits, attempts)
    if (!key) {
      guide.textContent = drill ? 'Øvingen er ferdig. Hageresultatet står.' :
        `Alle fem frøene er plantet. ${firstTries} av ${hits} riktig på første forsøk.`
      return
    }
    const label = key === ' ' ? 'Mellomrom' : key.toUpperCase()
    const repeat = key === current[cursor - 1]
    const move = repeat ? 'Løft venstre langfinger og trykk E igjen.' :
      `Trykk ${label} med ${fingers[key]}.`
    guide.textContent = (errors >= 2 ? 'Ta det sakte. ' : errors ? 'Prøv igjen. ' : '') + move +
      (errors >= 2 && !drill ? ' Du kan øve på dette frøet senere.' : '')
    const cue = repeat || (cursor === 0 && ['sol', 'erter', 'mynte'].includes(current)) || key === ' '
    if (!reduced.matches && ((!errors && cue) || errors === 2)) {
      demonstration = deck.litCap()?.animate([
        { transform: 'translateY(0)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0)' },
      ], errors ? 1400 : 650)
    }
    if (!drill && !errors && cue) hooks.onCue?.(key)
  }

  function onKey(character: string) {
    const current = words[index]
    if (!active || !current) return
    const key = current[cursor]!
    const correct = character === key
    attempts++
    deck.feedback(character, correct)
    if (reduced.matches) {
      root.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
    }
    if (!correct) {
      streak = 0
      errors++
      if (words === seeds) missed.add(current)
      show()
      if (errors === 2 && words === seeds) hooks.onRepeatedMiss?.(key)
      return
    }
    hits++
    streak++
    if (!errors) firstTries++
    errors = 0
    cursor++
    if (cursor === current.length) {
      deck.payoff()
      index++
      cursor = 0
    }
    if (!reduced.matches) {
      water.getAnimations().forEach(animation => animation.cancel())
      water.animate([{ strokeDashoffset: '24' }, { strokeDashoffset: '0' }], 420)
    }
    show()
    if (index === seeds.length && words === seeds) hooks.onFinish?.({ positions: hits, firstTries })
  }

  function start(next: string[]) {
    if (!active) return
    words = next
    if (words === seeds) missed.clear()
    root.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
    index = cursor = errors = hits = attempts = firstTries = streak = 0
    show()
    screen.focus({ preventScroll: true })
  }
  practice!.onclick = () => start([...missed])
  replay!.onclick = () => start(seeds)
  show()
  return () => {
    active = false
    if (root.contains(scene)) root.replaceChildren()
  }
}
