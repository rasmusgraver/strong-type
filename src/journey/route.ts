export const chapters = [
  'Finn tastene', 'Finn en rytme', 'Bygg ord', 'Bruk hele tastaturet',
  'Skriv presist', 'Bygg fart',
]

// Only prompts count toward a finish. Each guide string is a separate, untimed exercise.
function level<const ID extends string>(id: ID, name: string, prompts: string[], guide: string[],
  tip: string, settings: string, after: string[] = [], paceMs?: number) {
  return { id, name, prompts, guide, tip, settings, after, paceMs, positions: prompts.join('').length }
}

export const route = [
  level('balloon-bop', 'Ballongbop', ['fjfjffjj'], ['fj'],
    'Kjenn prikkene under pekefingrene. Løft mellom trykkene. Ingen Shift.', '8 støt'),
  level('obby-climb', 'Obby-klatring', ['fjdkjfkdfkjd'], ['dk'],
    'Legg langfingrene ved siden av F og J.', 'Innerste taster · 12 hopp · dag', ['sl']),
  level('block-miner', 'Blokkminer', ['slsl', 'aøaø', 'ghgh', 'ded', 'kik'], ['sl', 'aø', 'gh', 'ded', 'kik'],
    'Start med ringfingrene, så lillefingrene. Strekk inn eller opp, og kom tilbake.', '5 grupper'),
  level('tile-drop', 'Brikkefall', ['fjdkslaghjdf'], ['fjdk', 'slag', 'hjdf'],
    'Følg landingshjelpen. Ett trykk plasserer en hel brikke.', 'Hjemmerad · 12 brikker · hjelp på'),
  level('stage-beat', 'Scenetakt', ['fjdk', 'slaø', 'fjdkslaø'], ['fjdk', 'slaø'],
    'Følg bare den lysende noten. Den venter på deg.', '60 BPM-forslag', ['frf', 'juj']),
  level('beat-jump', 'Takthopp', ['fjdkslaøjfkdlsøa'], ['fjdkslaø'],
    'Prøv et sent hopp. Du kan fortsatt lande.', '90 BPM · 8 fingre · lyd på', ['ftf', 'lol']),
  level('rhythm-duel', 'Rytmeduell', ['fjfj', 'dfjk', 'jjfd', 'fkdj'], ['fjfj'],
    'Hør, og gjenta. Hør kallet igjen eller avslutt etter musikken.', '100 BPM · DFJK · lyd på · 4 riff'),
  level('ninja-signs', 'Ninjategn', ['he', 'hi', 'th', 'er', 'ou', 'in'], ['jnj', 'he', 'hi', 'th', 'er', 'ou', 'in'],
    'Trykk én tast om gangen, ikke to samtidig.', '6 par'),
  level('garden-grow', 'Hagevekst', ['sol', 'frø', 'erter', 'mynte', 'så frø'], ['sol', 'pm', 'y', 'æ', 'å', 'så frø'],
    'Løft mellom de to E-trykkene. Bruk tommelen til å binde sammen ord.', '5 plantinger'),
  level('critter-catch', 'Krypfangst', ['mus', 'katt', 'rev', 'ulv'], ['mus', 'mose', 'cv'],
    'Strekk ned til C og V, og kom tilbake.', '4 navn'),
  level('lawn-guard', 'Plenvakt', ['bønn', 'blad', 'regn', 'pære', 'lønn'], ['blad'],
    'Følg én bane. Vandrerne venter til du har skrevet ordet.', '4 bokstaver · 5 ord', ['mynte te', 'sws', 'aqa']),
  level('fishing-pier', 'Fiskebrygge', ['torsk', 'laks', 'steinbit', 'sei', 'ørret'], ['jyj', 'fbf', 'puf', 'fer', 'snap', 'per'],
    'Bind sammen puf og fer, så snap og per. Ingen ekstra mellomrom.', '5 fisker · blandet rekkefølge', ['a ray']),
  level('lane-runner', 'Baneløper', ['kxavhurmjfqobtedwzigyncsplæøå'], ['sxs', 'aza', 'wax', 'quiz'],
    'Strekk ned til X og Z. Styr med bokstaver, ikke piltaster.', '29 bokstaver · dag'),
  level('four-elements', 'Fire elementer', ['vann', 'jord', 'ild', '2749'], ['vann', 'jord', 'ild', 'vbnm', '27', '49'],
    'Bruk tallraden over bokstavene. Strekk opp og kom tilbake.', 'Vann først · 16 taster'),
  level('crew-tasks', 'Mannskapskoder', ['13', '56', '80', '4729', '47-2', '9-3'], ['13', '56', '80', '4729', '-'],
    'Ta to tall om gangen, så bindestrek.', '6 koder', ['min boks']),
  level('ink-turf', 'Blekkmørje', ['jeg pakker med meg fem blå bøker og en seilbåt'], ['jeg pakker med meg', 'fem blå bøker', 'og en seilbåt'],
    'Bind sammen de tre delene med mellomrom. Rivalens blekk kan ikke slette arbeidet.', '3 deler · 46 tegn'),
  level('ring-rush', 'Ringrus', ['gå', 'rekke', 'gå.', 'gå, gå.', 'rød ring.'], ['gå', '.,'],
    'Kopier små bokstaver presist. Slå av Caps Lock. Bare rekken kan sprekke.', '5 oppgaver', [], 1200),
  level('spell-duel', 'Trylleduell', ['aurell.', 'niva lux.', 'vestra, stig.'], ['aurell.', 'niva lux.', 'vestra, stig.'],
    'Kopier trylleformelen du ser, med mellomrom og tegnsetting.', '3 formler · fraser', [], 1200),
  level('dungeon-rooms', 'Fangehull', ['Ring, bjelle!', 'Er det dag?', 'Måne, skin!'], ['rRr', 'iIi', '!', '?'],
    'Hold motsatt Shift, trykk, og slipp. På skjermen: trykk Shift én gang per tegn.', '3 rom · korte inskripsjoner', [], 1300),
  level('order-up', 'Bestilling', ['Melk?', '2 paier.', '2 Tangfries, ikke salt!'], ['Melk?', '2 paier.', '2 Tangfries,', ' ikke salt!'],
    'Pause ved kommaet. Behold mellomrommet etter.', '3 bilag', [], 1250),
  level('microgame-rush', 'Minispillrus', ['slafs', 'tygg', 'plukk', 'pump', 'klekk'], ['slafs'],
    'Fem sekunder gir bare bonuspoeng. Ordet venter.', 'Slafs først · 700 ms poenglinje', [], 1400),
  level('kart-dash', 'Kartdash', ['rød kart.', 'vi kjører fort.', 'vi passerer mål.'], ['rød kart.'],
    'Rene ord gir boost. Fortsett å skrive gjennom en skrens.', '3 runder', [], 1000),
  level('web-swing', 'Nettspinn', ['ta vinden.', 'fly forbi toget.', 'takene gløder.'], ['ta vinden.'],
    'Avslutt hver blokk med punktum. Hold rytmen gjennom svingen.', 'Dag · 3 blokker', [], 900),
  level('beam-clash', 'Strålekamp', ['gå', 'din kraft', 'Gå, lag!', 'Vi vinner, 2-1!'], ['gå', 'Gå, lag!', '2-1!'],
    'Hver bølge teller. Siste riktige tegn vinner uansett fart.', '4 bølger', [], 800),
]
export type Level = typeof route[number]
export type LevelId = Level['id']
export const chapterOf = (level: Level) => Math.floor(route.indexOf(level) / 4)
export const exact = (level: Level) => chapterOf(level) >= 4
export const paceLabel = (level: Level) => level.paceMs === undefined ? '' :
  `maks ${(level.paceMs / 1000).toFixed(1).replace('.', ',')} s per tast`
