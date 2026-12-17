export interface PhysicalKey {
  id: string
  // The character the key produces unshifted, or the modifier name when finger < 0.
  unshifted: string
  shifted: string
  finger: number
  width: number
}

const key = (id: string, unshifted: string, shifted: string, finger: number, width = 1): PhysicalKey =>
  ({ id, unshifted, shifted, finger, width })
const modifier = (name: string, width: number): PhysicalKey => key(name, name, name, -1, width)

// Norwegian Bokmål, standard Windows/macOS printable keys. Dead keys keep their
// unshifted label and are never required by the journey.
export const rows: readonly (readonly PhysicalKey[])[] = [
  [
    key('TLDE', '|', '§', 0),
    key('AE01', '1', '!', 0), key('AE02', '2', '"', 1), key('AE03', '3', '#', 2),
    key('AE04', '4', '¤', 3), key('AE05', '5', '%', 3), key('AE06', '6', '&', 6),
    key('AE07', '7', '/', 6), key('AE08', '8', '(', 7), key('AE09', '9', ')', 8),
    key('AE10', '0', '=', 9), key('AE11', '+', '?', 9), key('AE12', '\\', '`', 9),
    modifier('delete', 2),
  ],
  [
    modifier('tab', 1.5),
    key('AD01', 'q', 'Q', 0), key('AD02', 'w', 'W', 1), key('AD03', 'e', 'E', 2),
    key('AD04', 'r', 'R', 3), key('AD05', 't', 'T', 3), key('AD06', 'y', 'Y', 6),
    key('AD07', 'u', 'U', 6), key('AD08', 'i', 'I', 7), key('AD09', 'o', 'O', 8),
    key('AD10', 'p', 'P', 9), key('AD11', 'å', 'Å', 9), key('AD12', '¨', '^', 9),
    key('BKSL', "'", '*', 9, 1.5),
  ],
  [
    modifier('caps', 1.75),
    key('AC01', 'a', 'A', 0), key('AC02', 's', 'S', 1), key('AC03', 'd', 'D', 2),
    key('AC04', 'f', 'F', 3), key('AC05', 'g', 'G', 3), key('AC06', 'h', 'H', 6),
    key('AC07', 'j', 'J', 6), key('AC08', 'k', 'K', 7), key('AC09', 'l', 'L', 8),
    key('AC10', 'ø', 'Ø', 9), key('AC11', 'æ', 'Æ', 9),
    modifier('return', 2.25),
  ],
  [
    modifier('shift', 1.25),
    key('LSGT', '<', '>', 0),
    key('AB01', 'z', 'Z', 0), key('AB02', 'x', 'X', 1), key('AB03', 'c', 'C', 2),
    key('AB04', 'v', 'V', 3), key('AB05', 'b', 'B', 3), key('AB06', 'n', 'N', 6),
    key('AB07', 'm', 'M', 6), key('AB08', ',', ';', 7), key('AB09', '.', ':', 8),
    key('AB10', '-', '_', 9),
    modifier('shift', 2.75),
  ],
]

export const spaceKey = key('SPCE', ' ', ' ', 5, 6.25)
export const printable = [...rows.flat(), spaceKey].filter(item => item.finger >= 0)
export const homeKeys = ['a', 's', 'd', 'f', '', '', 'j', 'k', 'l', 'ø']

export function keyFor(character: string): PhysicalKey | undefined {
  return printable.find(item => item.unshifted === character || item.shifted === character)
}

export function baseKey(character: string): string {
  return keyFor(character)?.unshifted ?? ''
}

export function needsShift(character: string): boolean {
  const item = keyFor(character)
  return !!item && item.unshifted !== character
}

// Called with an unshifted label from the drawn keyboard.
export function withShift(character: string): string {
  return keyFor(character)?.shifted ?? character.toUpperCase()
}

export function fingerFor(character: string): number {
  return keyFor(character)?.finger ?? -1
}

export function display(key: PhysicalKey): string {
  if (key.unshifted === 'return') return 'Enter'
  if (key.unshifted === 'delete') return 'Slett'
  return key.finger < 0 || /^[a-zæøå]$/i.test(key.unshifted) ? key.unshifted.toUpperCase() : key.unshifted
}

export function displayWhenShifted(key: PhysicalKey): string {
  return key.shifted || key.unshifted.toUpperCase()
}
