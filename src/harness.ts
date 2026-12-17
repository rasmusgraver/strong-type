import type { RunSummaryV1 } from './run'
import { goalStatus, InvalidProgress, type Progress, type ProgressRules } from './progress'
import { saves } from './save'

// Diagnostic thresholds exercise the plumbing only, not gameplay policy.
const rules: ProgressRules = {
  rulesVersion: 'diagnostic-2', previousVersions: ['diagnostic-1'],
  goal: { metric: 'matching', target: 10 },
  achievements: [{ id: 'check-1', metric: 'runs', target: 1 }], retiredIds: ['check-0'],
}

export function mount(main: HTMLElement) {
  if (new URLSearchParams(location.search).get('level') === 'rhythm-duel') {
    void import('./rhythm-duel').then(({ mount }) => mount(main, detail => {
      main.dispatchEvent(new CustomEvent('rhythm-duel:complete', { detail, bubbles: true }))
    }))
    return
  }
  main.innerHTML = `
    <h1>Lokal inndatatest</h1>
    <p>Skriv en referanse, og skriv den i det andre feltet. Fullfør tømmer feltene og viser en oppsummering uten teksten.</p>
    <p><label>Referanse <input id="reference" autocomplete="off" spellcheck="false" disabled></label></p>
    <p><label>Skriving <input id="typing" autocomplete="off" spellcheck="false" disabled></label></p>
    <button id="finish" disabled>Fullfør</button>
    <button id="retry" disabled>Prøv siste lagring igjen</button>
    <pre aria-live="polite"></pre>
    <h2>Test av privat progresjon</h2>
    <p id="totals"></p>
    <p role="status">Sjekker lokal lagring…</p>
    <p>Lagring kan være midlertidig. Sletting av nettsteddata eller avsluttet privat nettlesing kan fjerne progresjonen. Alle med en sikkerhetskopi kan lese den.</p>
    <fieldset disabled>
      <legend>Lokal sikkerhetskopi</legend>
      <button id="export">Eksporter progresjon</button>
      <button id="reset">Nullstill progresjon</button>
      <p><label>Gjenopprett fra fil <input type="file" accept=".json" id="restore"></label></p>
    </fieldset>
    `
  const input = (id: string) => main.querySelector<HTMLInputElement>('#' + id)!
  const reference = input('reference')
  const typing = input('typing')
  const restore = input('restore')
  const finish = main.querySelector<HTMLButtonElement>('#finish')!
  const retry = main.querySelector<HTMLButtonElement>('#retry')!
  const backup = main.querySelector('fieldset')!
  const output = main.querySelector('pre')!
  const totals = main.querySelector<HTMLElement>('#totals')!
  const status = main.querySelector<HTMLElement>('[role=status]')!
  const save = saves(rules)
  let start: number | undefined
  let pending: Promise<string | null>
  let last: RunSummaryV1 | undefined

  function show(progress: Progress, message: string) {
    const { metric, value, target, reached } = goalStatus(progress, rules)
    totals.textContent = `Runder: ${progress.runs} · ${metric}: ${value}/${target}${reached ? ' (nådd)' : ''} · Opplåst: ${progress.unlocked.join(', ') || 'ingen'}`
    status.textContent = message
  }

  async function perform(action: () => Promise<void>, savingRun = false) {
    backup.disabled = reference.disabled = retry.disabled = finish.disabled = typing.disabled = true
    try {
      await action()
    } catch (error) {
      status.textContent = error instanceof InvalidProgress
        ? 'Ugyldig eller inkompatibel progresjon. Ingenting er endret.'
        : savingRun
          ? 'Runden ble ikke lagret. Prøv igjen før du skriver mer eller laster på nytt. Du kan fortsatt øve.'
          : 'Lagring er utilgjengelig. Endringer er ikke lagret. Du kan fortsatt øve.'
    } finally {
      reference.disabled = backup.disabled = false
      typing.disabled = !reference.value
      retry.disabled = !last
    }
  }

  function clearRun() {
    last = undefined
    output.textContent = ''
    reference.value = typing.value = ''
  }

  reference.oninput = () => {
    typing.disabled = !reference.value
  }
  typing.oninput = () => {
    if (start === undefined) {
      status.textContent = 'Runden er i gang. Sjekker lokal lagring…'
      start = performance.now()
      backup.disabled = retry.disabled = reference.disabled = true
      pending = save.begin().then(id => {
        status.textContent = 'Klar til å lagre lokalt ved Fullfør.'
        return id
      }).catch(() => {
        status.textContent = 'Lagring er utilgjengelig. Runden blir ikke lagret lokalt.'
        return null
      })
    }
    finish.disabled = !typing.value
  }
  async function commit(summary: RunSummaryV1) {
    const { progress, applied, earned } = await save.complete(summary)
    show(progress, !applied ? 'Allerede lagret eller ikke lenger ventende. Ingenting lagt til.' :
      earned.length ? `Lagret lokalt. Ny opplåsing: ${earned.join(', ')}.` : 'Lagret lokalt.')
  }
  retry.onclick = () => perform(() => commit(last!), true)
  finish.onclick = () => {
    if (start === undefined) return
    // Count final code points only; clear input before waiting for storage.
    const expected = Array.from(reference.value)
    const entered = Array.from(typing.value)
    const counts = {
      entered: entered.length,
      matching: entered.filter((unit, index) => unit === expected[index]).length,
      elapsedMs: Math.round(performance.now() - start),
    }
    start = undefined
    clearRun()
    void perform(async () => {
      const id = await pending
      const summary: RunSummaryV1 = {
        version: 1, localRunId: id ?? crypto.randomUUID(), exerciseId: 'local-input',
        rulesVersion: rules.rulesVersion, ...counts,
      }
      output.textContent = JSON.stringify(summary, null, 2)
      if (!id) return
      last = summary
      await commit(summary)
    }, true).then(() => reference.focus())
  }
  main.querySelector<HTMLButtonElement>('#export')!.onclick = () => perform(async () => {
    const progress = await save.backup()
    const link = document.createElement('a')
    link.download = 'progress.json'
    link.href = URL.createObjectURL(new Blob([JSON.stringify(progress)], { type: 'application/json' }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    show(progress, 'Sikkerhetskopi forespurt.')
  })
  main.querySelector<HTMLButtonElement>('#reset')!.onclick = () => {
    if (!confirm('Slette lokal progresjon og avbryte alle ventende runder i denne nettleseren?')) return
    void perform(async () => {
      show(await save.reset(), 'Progresjonen er nullstilt.')
      clearRun()
    })
  }
  restore.onchange = () => {
    const file = restore.files?.[0]
    restore.value = ''
    if (!file || !confirm('Erstatte lokal progresjon og avbryte alle ventende runder i denne nettleseren?')) return
    void perform(async () => {
      show(await save.restore(file), 'Progresjonen er gjenopprettet.')
      clearRun()
    })
  }
  void perform(async () => show(await save.load(), 'Lokal lagring er klar.'))
}
