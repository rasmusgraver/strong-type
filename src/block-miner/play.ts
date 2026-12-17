import { mount } from './main'

const mine = document.querySelector<HTMLElement>('#mine')!
const replay = document.querySelector('button')!
let cleanup: (() => void) | undefined
function start() {
  cleanup?.()
  replay.textContent = 'Start igjen'
  cleanup = mount(mine, { onFinish: () => { replay.textContent = 'Spill igjen' } })
}
replay.onclick = start
start()
