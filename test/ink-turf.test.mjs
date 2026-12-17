import assert from 'node:assert/strict'
import test from 'node:test'
import { InkRun, phrases, sentence } from '../src/ink-turf/run.ts'

// Level 16 keeps both joining spaces and Norwegian letters playable, without a speed gate.
test('Ink Turf paints the alphabet over three phrases, even with no first tries', () => {
  const run = new InkRun()
  const target = 'jeg pakker med meg fem blå bøker og en seilbåt'
  assert.deepEqual(phrases.map(part => part.length), [18, 13, 13])
  assert.equal(sentence, target)
  for (const [index, key] of [...target].entries()) {
    run.press('1')
    run.press('2')
    assert.equal(run.cursor, index)
    assert.equal(run.next, key)
    assert.equal(run.press(key), true)
  }
  assert.equal(run.cursor, target.length)
  assert.equal(run.attempts, target.length * 3)
  assert.equal(run.firstTries, 0)
  assert.equal([...run.painted].sort().join(''), [...new Set(target.replace(/ /g, ''))].sort().join(''))
  assert.equal(run.press('.'), undefined)
})
