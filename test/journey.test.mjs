import assert from 'node:assert/strict'
import test from 'node:test'
import { chapters, chapterOf, route } from '../src/journey/route.ts'
import { complete, positionScore, restore } from '../src/journey/progress.ts'
import { baseKey, fingerFor, needsShift } from '../src/keyboard.ts'

// Beginner route: teach the physical key before a required prompt, including the quiet bridges.
test('six chapters introduce keys in pairs before use, then build exact typing', () => {
  const known = new Set()
  const shifts = new Set()
  const totals = chapters.map(() => 0)
  const introduce = group => {
    const before = known.size
    for (const key of group) {
      const finger = fingerFor(baseKey(key))
      assert.ok(finger >= 0, group)
      if (needsShift(key)) shifts.add(finger < 5 ? 'right' : 'left')
      known.add(baseKey(key))
    }
    assert.ok(known.size - before <= 2, group)
  }
  for (const level of route) {
    level.guide.forEach(introduce)
    if (level.id === 'lane-runner') for (const key of 'abcdefghijklmnopqrstuvwxyzæøå') assert.ok(known.has(key), key)
    if (level.id === 'crew-tasks') for (const key of '1234567890') assert.ok(known.has(key), key)
    if (level.id === 'dungeon-rooms') {
      assert.deepEqual(shifts, new Set(['left', 'right']))
      for (const [symbol, base] of [['!', '1'], ['?', '+']]) {
        assert.ok(level.guide.includes(symbol), `Separate Shift + ${base} example`)
        assert.equal(baseKey(symbol), base)
      }
    }
    for (const target of level.prompts.join('')) {
      assert.ok(known.has(baseKey(target)), `${level.id}: ${target}`)
      if (needsShift(target)) assert.ok(shifts.has(fingerFor(baseKey(target)) < 5 ? 'right' : 'left'))
      totals[chapterOf(level)]++
    }
    level.after.forEach(introduce)
  }
  assert.deepEqual(totals.slice(0, 6), [50, 60, 80, 107, 126, 137])
})

const marksFor = (level, missed = [], late = []) => [...level.prompts.join('')].map((target, i) => ({
  target, first: !missed.includes(i), late: late.includes(i),
}))
const finish = (level, missed = [], late = []) => ({
  positions: level.positions, firstTries: level.positions - missed.length, late: late.length,
  marks: marksFor(level, missed, late),
})

// Progression: 90 % clean (first try and on time) opens the next game; short drills never replace a finish.
test('resume follows distinct 90 percent finishes across all five chapter boundaries', () => {
  const ids = `balloon-bop obby-climb block-miner tile-drop stage-beat beat-jump rhythm-duel ninja-signs
    garden-grow critter-catch lawn-guard fishing-pier lane-runner four-elements crew-tasks ink-turf
    ring-rush spell-duel dungeon-rooms order-up microgame-rush kart-dash web-swing beam-clash`.split(/\s+/)
  let state = restore()
  for (const [i, id] of ids.entries()) {
    const level = route[i]
    assert.equal(state.next, id)
    const result = finish(level)
    assert.equal(complete(state, level, { positions: level.guide[0].length, firstTries: 0, late: 0, marks: [] }), null)
    if (i % 4 === 3 && route[i+1]) {
      const locked = route[i+1]
      assert.equal(complete(state, locked, finish(locked)), null)
    }
    const outcome = complete(state, level, result)
    assert.equal(outcome.passed, true)
    state = restore(JSON.parse(JSON.stringify(outcome.progress)))
    assert.deepEqual(complete(state, level, result).progress, state)
    assert.equal(Object.keys(state.best).length, i + 1)
  }
  assert.equal(state.next, null)
  assert.deepEqual(state.records, { stars: [], badges: [] })
})

// A miss or a slow key is an error: below 90 % clean the same level stays next and nothing unlocks.
test('below 90 percent clean stays on the same level; slow keys count as a separate error', () => {
  let state = restore()
  const first = route[0]
  const failed = complete(state, first, finish(first, [0]))
  assert.equal(failed.passed, false)
  assert.deepEqual(failed.progress, state)
  assert.equal(failed.progress.next, first.id)

  const passed = complete(state, first, finish(first))
  assert.equal(passed.passed, true)
  assert.equal(passed.progress.best[first.id], first.positions)
  state = passed.progress

  // Obby-klatring has 12 positions: 11/12 is 90 %, 10/12 is not. Five percent is not rounded up.
  const second = route[1]
  assert.equal(complete(state, second, finish(second, [0])).passed, true)
  assert.equal(complete(state, second, finish(second, [0, 1])).passed, false)

  // A late key is a clean-position loss even when every key was right on the first press.
  const timed = route.find(level => level.id === 'ring-rush')
  let timedState = restore()
  route.slice(0, route.indexOf(timed)).forEach(level => { timedState = complete(timedState, level, finish(level)).progress })
  const latePass = complete(timedState, timed, finish(timed, [], [0, 1]))
  assert.equal(latePass.passed, true)
  assert.equal(latePass.progress.best[timed.id], timed.positions - 2)
  const lateFail = complete(timedState, timed, finish(timed, [], [0, 1, 2, 3]))
  assert.equal(lateFail.passed, false)
  assert.deepEqual(lateFail.progress, timedState)
})

// STT-5: Skill Keys replace new stars and badges; past awards stay in Records and old credit needs certainty.
test('a version 1 save keeps its finishes and awards under Records and gains only certain credit', () => {
  const v1 = {
    version: 1, next: 'lane-runner', badges: [1, 2, 3],
    best: Object.fromEntries(route.slice(0, 12).map(level => [level.id, level.positions - 1])),
  }
  // One miss in each game: 7/8 stays under the 90 percent star; every longer game earned one.
  v1.stars = route.slice(1, 12).map(level => level.id)
  const state = restore(structuredClone(v1))
  assert.deepEqual(state.best, v1.best)
  assert.equal(state.next, 'lane-runner')
  assert.deepEqual(state.records, { stars: v1.stars, badges: [1, 2, 3] })
  assert.deepEqual(state.skills.fj, ['balloon-bop', 'obby-climb'])
  // Garden Grow's last prompt has one joining space; a miss there leaves Spaces open.
  assert.ok(!state.skills.spaces?.includes('garden-grow'))
  assert.ok(state.skills.words.includes('garden-grow'))
  assert.deepEqual(restore(structuredClone(state)), state)
  const next = complete(state, route[12], finish(route[12]))
  assert.deepEqual(next.progress.records, state.records)
  for (const bad of [{ ...v1, stars: ['balloon-bop'] }, { ...v1, badges: [1, 3] }, { ...v1, next: 'ink-turf' },
    { ...v1, best: { ...v1.best, 'lane-runner': 26 } }, { ...v1, version: 3 }, { ...state, records: { stars: ['ink-turf'], badges: [] } },
    { ...state, skills: { fj: ['balloon-bop', 'balloon-bop'] } }, { ...state, skills: { capitals: ['balloon-bop'] } },
    { ...state, skills: { fj: ['balloon-bop', 'obby-climb', 'stage-beat'] } }]) {
    assert.throws(() => restore(structuredClone(bad)))
  }
})

// Fishing Pier correction example: two early E taps at the second F cost just one position.
test('help arrives on the second miss and puffer keeps five first tries', () => {
  const score = positionScore()
  let cursor = 0
  const help = []
  for (const [i, key] of [...'pufeefer'].entries()) {
    const correct = key === 'puffer'[cursor]
    if (score.attempt(correct)) help.push(i)
    if (correct) cursor++
  }
  assert.deepEqual(help, [4])
  assert.deepEqual(score.result(), { positions: 6, firstTries: 5, late: 0 })
})
