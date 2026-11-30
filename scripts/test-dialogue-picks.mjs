import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const mission = JSON.parse(
  readFileSync(join(root, 'src/data/missions/day1-immigration.json'), 'utf8'),
)

function simulateSequence(turnIndex, pickIds) {
  const slots = { purpose: false, duration: false, lodging: false }
  let ti = turnIndex
  const disabled = new Set()

  for (const choiceId of pickIds) {
    const turn = mission.dialogue.turns[ti]
    if (!turn) return { error: 'no turn', ti, slots, disabled: [...disabled] }
    const choice = turn.choices.find((c) => c.id === choiceId)
    if (!choice) return { error: `unknown id ${choiceId}`, ti, slots }
    if (disabled.has(choice.id)) {
      return { error: `picked disabled ${choiceId}`, ti, slots }
    }
  if (choice.quality === 'good') {
      slots[choice.slot] = true
      ti += 1
      disabled.clear()
      continue
    }
    disabled.add(choice.id)
  }

  return { ti, slots, disabled: [...disabled] }
}

const turns = mission.dialogue.turns
const wrongThenAwkward = turns.map((turn, i) => {
  const wrong = turn.choices.find((c) => c.quality === 'wrong')
  const awkward = turn.choices.find((c) => c.quality === 'awkward')
  return { turn: i, wrong: wrong.id, awkward: awkward.id, result: simulateSequence(i, [wrong.id, awkward.id]) }
})

const awkwardThenWrong = turns.map((turn, i) => {
  const wrong = turn.choices.find((c) => c.quality === 'wrong')
  const awkward = turn.choices.find((c) => c.quality === 'awkward')
  return { turn: i, awkward: awkward.id, wrong: wrong.id, result: simulateSequence(i, [awkward.id, wrong.id]) }
})

/** Old UI pattern: reshuffle + reset line while still on same turn (user could mis-click good after shuffle). */
function oldShuffleRisk(turnIndex, firstId, secondId) {
  const turn = mission.dialogue.turns[turnIndex]
  const first = turn.choices.find((c) => c.id === firstId)
  const order1 = [...turn.choices].sort(() => -1)
  const order2 = [...turn.choices].sort(() => 1)
  const idx2 = order2.findIndex((c) => c.id === secondId)
  const goodIdx2 = order2.findIndex((c) => c.quality === 'good')
  return {
    firstQuality: first.quality,
    reshuffledBetween: order1.map((c) => c.id).join(',') !== order2.map((c) => c.id).join(','),
    secondPickIndex: idx2,
    goodAtIndex: goodIdx2,
    accidentalGoodNeighbor: Math.abs(idx2 - goodIdx2) <= 1,
  }
}

console.log('=== wrong → awkward (same turn, should NOT advance) ===')
for (const row of wrongThenAwkward) {
  const advanced = row.result.ti > row.turn
  console.log(
    `Turn ${row.turn} (${turns[row.turn].id}): advanced=${advanced} ti=${row.result.ti} slots=${JSON.stringify(row.result.slots)} disabled=${row.result.disabled.join(',')}`,
  )
}

console.log('\n=== awkward → wrong (same turn, should NOT advance) ===')
for (const row of awkwardThenWrong) {
  const advanced = row.result.ti > row.turn
  console.log(
    `Turn ${row.turn} (${turns[row.turn].id}): advanced=${advanced} ti=${row.result.ti} slots=${JSON.stringify(row.result.slots)} disabled=${row.result.disabled.join(',')}`,
  )
}

console.log('\n=== Old shuffle/mis-click risk (reshuffle between two wrong picks) ===')
for (let i = 0; i < 3; i++) {
  const w = turns[i].choices.find((c) => c.quality === 'wrong').id
  const a = turns[i].choices.find((c) => c.quality === 'awkward').id
  console.log(`Turn ${i} wrong→awkward:`, oldShuffleRisk(i, w, a))
  console.log(`Turn ${i} awkward→wrong:`, oldShuffleRisk(i, a, w))
}