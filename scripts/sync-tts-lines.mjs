// 게임 데이터의 영어 문장을 Edge Function의 허용 목록에 반영합니다.
// 대사를 바꾼 뒤 실행하고, 함수를 다시 배포하세요: node scripts/sync-tts-lines.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const loadTs = (path) => {
  const js = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
  return import(`data:text/javascript,${encodeURIComponent(js)}`)
}

const day1 = JSON.parse(read('src/data/missions/day1-immigration.json'))
const departure = JSON.parse(read('src/data/missions/airport-departure.json'))
const officer = await loadTs('src/data/officerLines.ts')
const { dialogue: liam } = await loadTs('src/components/liam-dialogue/dialogueData.ts')

const turns = day1.dialogue.turns
const retries = [officer.RETRY_AWKWARD, officer.RETRY_WRONG_FIRST, officer.RETRY_WRONG_AGAIN]
const lodging = JSON.parse(read('src/data/missions/lodging-homestay.json'))
const missions = [day1, departure, lodging]

// 숙소 미션: 턴마다 말하는 사람(emma / sarah)의 목소리로 읽습니다.
const lodgingVoice = (turn) =>
  lodging.dialogue.speakers.find((s) => s.id === (turn.speaker ?? lodging.dialogue.speakers[0].id))?.voice ?? 'emma'
const lodgingLines = { emma: [], sarah: [] }
for (const turn of lodging.dialogue.turns) {
  lodgingLines[lodgingVoice(turn)].push(turn.npcText, turn.reply, ...retries.map((retry) => `${retry} ${turn.npcText}`))
}
const lastTurn = lodging.dialogue.turns.at(-1)
lodgingLines[lodgingVoice(lastTurn)].push(lodging.dialogue.finishLine)
lodgingLines.sarah.push(lodging.exit.scene.announcement.text)

const lines = {
  james: [
    ...turns.flatMap((turn) => [turn.npcText, turn.reply, ...retries.map((retry) => `${retry} ${turn.npcText}`)]),
    officer.THANK_LINE,
    officer.WELCOME_LINE,
  ],
  emma: lodgingLines.emma,
  sarah: lodgingLines.sarah,
  liam: [liam.intro, liam.retry, liam.directions],
  announcer: [
    day1.exit.scene.announcement.text,
    ...day1.scene.hotspots.filter((spot) => spot.type === 'listen').map((spot) => spot.text),
  ],
  study: [
    ...missions.flatMap((m) => [...(m.expressions ?? []).map((e) => e.en), ...(m.vocabulary ?? []).map((v) => v.word)]),
    ...turns.flatMap((turn) => turn.choices.map((choice) => choice.naturalVersion)),
    ...lodging.dialogue.turns.flatMap((turn) => turn.choices.map((choice) => choice.naturalVersion)),
    ...(departure.puzzles ?? []).map((puzzle) => puzzle.line),
  ],
}

const clean = Object.fromEntries(
  Object.entries(lines).map(([name, list]) => [
    name,
    [...new Set(list.filter(Boolean).map((line) => line.replace(/\s+/g, ' ').trim()))],
  ]),
)

const target = 'supabase/functions/tts/index.ts'
const next = read(target).replace(
  /\/\/ <lines>[\s\S]*\/\/ <\/lines>/,
  () => `// <lines>\nconst LINES: Record<Character, string[]> = ${JSON.stringify(clean, null, 2)}\n// </lines>`,
)
writeFileSync(new URL(target, root), next)
console.log(Object.entries(clean).map(([name, list]) => `${name}: ${list.length}`).join(', '))
