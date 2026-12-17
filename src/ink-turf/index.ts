import { mountDeck } from '../deck'
import { InkRun, phrases, sentence } from './run'
import './style.css'

type Hooks = {
  onCue?: (key: string) => void
  onRepeatedMiss?: (key: string) => void
  onFinish?: (result: { positions: number; firstTries: number }) => void
}

const rival = 'querjnzl'

function arena() {
  const content = document.createElement('div')
  content.className = 'ink-arena'
  content.innerHTML = `
    <div class="ink-field" aria-hidden="true">
      <strong class="ink-pink"></strong><strong class="ink-lime"></strong>
    </div>
    <div class="ink-line"></div>`
  const field = content.querySelector('.ink-field')!
  const tiles = new Map<string, HTMLElement>()
  for (const [row, letters] of ['qwertyuiopå', 'asdfghjkløæ', 'zxcvbnm,.-'].entries()) {
    for (const [column, key] of [...letters].entries()) {
      const tile = document.createElement('b')
      tile.textContent = key.toUpperCase()
      tile.style.left = `${(133 + 53 * column + 12 * row) / 7.5}%`
      tile.style.top = `${(63 + 50 * row) / 2.6}%`
      tile.style.setProperty('--tilt', `${(column * 7 + row * 3) % 17 - 8}deg`)
      field.append(tile)
      tiles.set(key, tile)
    }
  }
  const line = content.querySelector('.ink-line')!
  let offset = 0
  const groups = phrases.map((phrase, i) => {
    const start = offset
    const group = document.createElement('div')
    const text = phrase + (i < phrases.length - 1 ? ' ' : '')
    offset += text.length
    for (const key of text) {
      const symbol = document.createElement('span')
      if (key === ' ') symbol.className = 'space'
      symbol.textContent = key === ' ' ? '␣' : key
      group.append(symbol)
    }
    line.append(group)
    return { group, text, start }
  })
  line.setAttribute('aria-label', sentence)
  const symbols = line.querySelectorAll('span')
  function paint(run: InkRun) {
    for (const [key, tile] of tiles) {
      tile.classList.toggle('claimed', run.painted.has(key))
      tile.classList.toggle('target', key === run.next)
    }
    const remaining = [...rival].filter(key => !run.painted.has(key))
    field.querySelector('.ink-pink')!.textContent = `${Math.round(run.painted.size / 29 * 100)}%`
    field.querySelector('.ink-lime')!.textContent = `${Math.round(remaining.length / 29 * 100)}%`
    symbols.forEach((symbol, i) => {
      symbol.classList.toggle('done', i < run.cursor)
      symbol.classList.toggle('next', i === run.cursor)
    })
    const active = groups.find(({ start, text }) => run.cursor < start + text.length)
    for (const part of groups) part.group.classList.toggle('active', part === active)
    return active ?? groups.at(-1)!
  }
  return { content, paint }
}

export function mount(root: HTMLElement, hooks: Hooks = {}) {
  const host = document.createElement('div')
  host.className = 'ink-turf'
  root.replaceChildren(host)
  const { content, paint } = arena()
  let run = new InkRun()
  const deck = mountDeck(host, {
    name: 'Blekkmørje', tint: '#261e34', content, sound: 'ink-turf',
    howTo: 'Mal alle 29 bokstaver rosa. Skriv den lyse delen. Trykk mellomrom for hver ␣. Ta pause når du vil.',
    onKey(key) {
      const hit = run.press(key)
      if (hit === undefined) return
      deck.feedback(key, hit)
      // Each finished word lands its paint on the turf.
      if (hit && key !== ' ' && (!run.next || run.next === ' ')) deck.payoff()
      draw()
      if (!run.next) hooks.onFinish?.({ positions: run.cursor, firstTries: run.firstTries })
      else if (run.misses === 2) hooks.onRepeatedMiss?.(run.next)
      else if (hit && sentence.indexOf(run.next) === run.cursor) hooks.onCue?.(run.next)
    },
  })
  const screen = host.querySelector<HTMLElement>('.screen')!
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  const replay = document.createElement('button')
  replay.type = 'button'
  replay.textContent = 'Spill igjen'
  host.append(status, replay)
  function draw() {
    const { start, text } = paint(run)
    deck.show(text, run.cursor - start, run.streak, run.cursor, run.attempts)
    replay.hidden = !!run.next
    host.classList.toggle('finished', !run.next)
    if (!run.next) status.textContent = `Alle 29 bokstaver er malt! ${run.firstTries} av ${run.cursor} på første forsøk.`
    else if (run.misses) status.textContent = `Prøv ${run.next === ' ' ? 'mellomrom med tommelen' : run.next.toUpperCase() + ' med den lysende fingeren'} igjen.`
    else if (run.cursor - start === text.length - 1 && run.next === ' ') {
      status.textContent = 'Delen er ferdig. Trykk mellomrom når du er klar.'
    } else status.textContent = ''
  }
  replay.onclick = () => {
    run = new InkRun()
    draw()
    screen.focus()
    hooks.onCue?.(run.next!)
  }
  const pause = () => screen.blur()
  window.addEventListener('blur', pause)
  draw()
  hooks.onCue?.(run.next!)
  return () => {
    window.removeEventListener('blur', pause)
    host.remove()
  }
}
