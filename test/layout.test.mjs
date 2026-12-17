import assert from 'node:assert/strict'
import test from 'node:test'
import { route } from '../src/journey/route.ts'
import { baseKey, display, fingerFor, homeKeys, keyFor, needsShift, printable, rows, withShift } from '../src/layout.ts'

// Norwegian Bokmål: the keys the journey can ask for, on their physical positions.
test('Norwegian layout maps letters, symbols and Shift pairs', () => {
  const expected = {
    'æ': ['AC11', false], 'ø': ['AC10', false], 'å': ['AD11', false],
    'Æ': ['AC11', true], 'Ø': ['AC10', true], 'Å': ['AD11', true],
    '?': ['AE11', true], '/': ['AE07', true], '!': ['AE01', true],
    '-': ['AB10', false], ',': ['AB08', false], '.': ['AB09', false],
    ';': ['AB08', true], ':': ['AB09', true], "'": ['BKSL', false],
    '+': ['AE11', false], 'B': ['AB05', true], '@': [undefined, false],
  }
  for (const [character, [id, shift]] of Object.entries(expected)) {
    assert.equal(keyFor(character)?.id, id, character)
    assert.equal(needsShift(character), shift, character)
  }
  assert.equal(baseKey('Ø'), 'ø')
  assert.equal(baseKey('?'), '+')
  assert.equal(withShift('ø'), 'Ø')
  assert.equal(withShift('7'), '/')
  assert.equal(withShift('+'), '?')
  assert.equal(withShift(','), ';')
})

test('the drawn keyboard is Norwegian and keeps one home key per finger', () => {
  for (const item of rows[2].filter(key => key.finger >= 0)) assert.ok('asdfghjkløæ'.includes(item.unshifted))
  for (const label of ['[', ']', ';']) assert.ok(!printable.some(item => item.unshifted === label), label)
  for (const label of ['å', 'ø', 'æ', '¨', "'", '<', '+', '-']) assert.ok(printable.some(item => item.unshifted === label), label)
  assert.deepEqual(homeKeys, ['a', 's', 'd', 'f', '', '', 'j', 'k', 'l', 'ø'])
  assert.equal(display(keyFor('ø')), 'Ø')
  assert.equal(display(keyFor(',')), ',')
  assert.equal(fingerFor('ø'), 9)
  assert.equal(fingerFor('å'), 9)
  assert.equal(fingerFor('æ'), 9)
})

test('every character the journey asks for is typable on the Norwegian layout', () => {
  const asked = new Set(route.map(level => level.prompts.join('')).join('').split(''))
  for (const character of asked) {
    if (character === ' ') continue
    assert.ok(keyFor(character), `unmapped prompt character ${JSON.stringify(character)}`)
  }
})
