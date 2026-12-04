// OpenRouter Speech API 중계 함수. API Key는 Supabase Secrets에만 둡니다.
// Secrets: OPENROUTER_API_KEY (필수), OPENROUTER_TTS_MODEL (선택),
//          OPENROUTER_TTS_VOICE_JAMES / _LIAM / _ANNOUNCER / _STUDY / _EMMA / _SARAH (선택, Fish Audio 음성 ID)
import { createClient } from 'npm:@supabase/supabase-js@2'

const DEFAULT_MODEL = 'fish-audio/s2.1-pro-free:free'
const BUCKET = 'tts-audio'
const CACHE_VERSION = 'v1'

type Character = 'james' | 'liam' | 'announcer' | 'study' | 'emma' | 'sarah'

// 말투 안내만 보냅니다. 성별·억양은 이 값으로 보장되지 않습니다.
const INSTRUCTIONS: Record<Character, string> = {
  james: 'Calm, trustworthy immigration officer. Clear and measured. Speak with a natural New Zealand English accent.',
  liam: 'Bright, friendly airport guide. Warm and natural. Speak with a natural New Zealand English accent.',
  announcer: 'Clear, professional airport public announcement. Speak with a natural New Zealand English accent.',
  emma: 'Polite, professional hotel receptionist, a young woman. Warm and helpful. Speak with a natural New Zealand English accent.',
  sarah: 'Warm, kind host mum, a friendly woman. Cheerful and welcoming. Speak with a natural New Zealand English accent.',
  study: 'Clear pronunciation for an English learner, natural intonation. Speak with a natural New Zealand English accent.',
}

// 이 목록의 문장만 음성으로 만듭니다. `node scripts/sync-tts-lines.mjs`가 갱신합니다.
// <lines>
const LINES: Record<Character, string[]> = {
  "james": [
    "Hello. What is the purpose of your visit?",
    "Great! Have fun with your studies.",
    "Sorry, could you say that again? Hello. What is the purpose of your visit?",
    "Oh! Really? Please try again. Hello. What is the purpose of your visit?",
    "Please try again. Hello. What is the purpose of your visit?",
    "How long will you stay?",
    "Three months? Enjoy your time in New Zealand!",
    "Sorry, could you say that again? How long will you stay?",
    "Oh! Really? Please try again. How long will you stay?",
    "Please try again. How long will you stay?",
    "Where will you be staying?",
    "A homestay in Auckland? That sounds lovely!",
    "Sorry, could you say that again? Where will you be staying?",
    "Oh! Really? Please try again. Where will you be staying?",
    "Please try again. Where will you be staying?",
    "Are you bringing any food, plants, or hiking gear?",
    "Thank you for telling me. Let me check them for you.",
    "Sorry, could you say that again? Are you bringing any food, plants, or hiking gear?",
    "Oh! Really? Please try again. Are you bringing any food, plants, or hiking gear?",
    "Please try again. Are you bringing any food, plants, or hiking gear?",
    "Great, thank you.",
    "Everything looks good. Welcome to New Zealand!"
  ],
  "emma": [
    "Hello! Welcome to Harbour View Hotel. Do you have a reservation?",
    "Thank you. Let me check the computer.",
    "Sorry, could you say that again? Hello! Welcome to Harbour View Hotel. Do you have a reservation?",
    "Oh! Really? Please try again. Hello! Welcome to Harbour View Hotel. Do you have a reservation?",
    "Please try again. Hello! Welcome to Harbour View Hotel. Do you have a reservation?",
    "Sorry, I can't find your name. Can I see your booking?",
    "Thank you. Hmm, let me look at this.",
    "Sorry, could you say that again? Sorry, I can't find your name. Can I see your booking?",
    "Oh! Really? Please try again. Sorry, I can't find your name. Can I see your booking?",
    "Please try again. Sorry, I can't find your name. Can I see your booking?",
    "Hmm, this is a homestay address. Is something wrong?",
    "Oh no, the taxi must have dropped you at the wrong hotel.",
    "Sorry, could you say that again? Hmm, this is a homestay address. Is something wrong?",
    "Oh! Really? Please try again. Hmm, this is a homestay address. Is something wrong?",
    "Please try again. Hmm, this is a homestay address. Is something wrong?",
    "Oh no! How can I help you?",
    "Of course. Let me call Sarah right now.",
    "Sorry, could you say that again? Oh no! How can I help you?",
    "Oh! Really? Please try again. Oh no! How can I help you?",
    "Please try again. Oh no! How can I help you?"
  ],
  "sarah": [
    "Hi! Are you the new student? I'm Sarah, your host mum.",
    "Please, call me Sarah! Nice to meet you.",
    "Sorry, could you say that again? Hi! Are you the new student? I'm Sarah, your host mum.",
    "Oh! Really? Please try again. Hi! Are you the new student? I'm Sarah, your host mum.",
    "Please try again. Hi! Are you the new student? I'm Sarah, your host mum.",
    "Sorry about the mix-up. Shall we go home?",
    "No worries. Let's go!",
    "Sorry, could you say that again? Sorry about the mix-up. Shall we go home?",
    "Oh! Really? Please try again. Sorry about the mix-up. Shall we go home?",
    "Please try again. Sorry about the mix-up. Shall we go home?",
    "Come in! You can leave your shoes here.",
    "Just put it by the sofa for now.",
    "Sorry, could you say that again? Come in! You can leave your shoes here.",
    "Oh! Really? Please try again. Come in! You can leave your shoes here.",
    "Please try again. Come in! You can leave your shoes here.",
    "Make yourself at home! Do you need anything?",
    "It's just over there. Help yourself to some water!",
    "Sorry, could you say that again? Make yourself at home! Do you need anything?",
    "Oh! Really? Please try again. Make yourself at home! Do you need anything?",
    "Please try again. Make yourself at home! Do you need anything?",
    "Let me show you around. Do you have any questions?",
    "Your room is upstairs, the second door. Can you find it?",
    "Sorry, could you say that again? Let me show you around. Do you have any questions?",
    "Oh! Really? Please try again. Let me show you around. Do you have any questions?",
    "Please try again. Let me show you around. Do you have any questions?",
    "Go ahead. I'll wait right here.",
    "Your room is upstairs, the second door."
  ],
  "liam": [
    "Ah, you found the kiwi! Nice job! Now, where are you headed? I can show you the way.",
    "That’s not where you need to go. Try again!",
    "Go straight and turn right. You’ll see the exit next to the information desk."
  ],
  "announcer": [
    "Attention, please. Passengers meeting their host families should use Exit 7. Passengers taking a taxi should use Exit 5, and those taking a bus should use Exit 9.",
    "This is an airport announcement. Students, please keep your passport and arrival card ready. Your group number is 8. Wait until group 8 is called, then walk to the immigration desk."
  ],
  "study": [
    "What is the purpose of your visit?",
    "I'm here to study.",
    "How long will you stay?",
    "Where will you be staying?",
    "Could you say that again?",
    "I'd like to fill out this form.",
    "purpose",
    "study",
    "stay",
    "homestay",
    "passport",
    "officer",
    "form",
    "desk",
    "arrival",
    "group",
    "Where is the departure gate?",
    "I'd like to check in, please.",
    "What time does boarding start?",
    "Have a nice flight!",
    "I have a reservation.",
    "I think I'm at the wrong place.",
    "Could you call this number for me?",
    "Are you Mrs. Taylor?",
    "Where should I put my bag?",
    "Where is the kitchen?",
    "Help yourself.",
    "reservation",
    "check in",
    "wrong",
    "address",
    "host family",
    "kitchen",
    "bathroom",
    "upstairs",
    "shoes",
    "I'll stay for three months.",
    "I'll be staying at a homestay in Auckland.",
    "Yes, I have hiking boots. I'd like to declare them.",
    "Yes, I have a reservation.",
    "Sure. Here is my booking.",
    "Yes, I am. Are you Mrs. Taylor?",
    "Yes, thank you for picking me up.",
    "Okay. Where should I put my bag?",
    "Where is the kitchen? I'm thirsty.",
    "Thank you. Which room is mine?",
    "Attention please. Flight KE712 to Auckland will begin boarding at gate 15 in twenty minutes.",
    "Good afternoon. How can I help you today?"
  ]
}
// </lines>

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Expose-Headers': 'X-TTS-Cache, X-TTS-Voice',
}

const normalize = (value: string) =>
  value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()

const fail = (status: number, error: string) => Response.json({ error }, { status, headers: CORS })

const audioResponse = (body: Blob | ArrayBuffer, cache: 'hit' | 'miss', voice: string) =>
  new Response(body, {
    headers: { ...CORS, 'Content-Type': 'audio/mpeg', 'X-TTS-Cache': cache, 'X-TTS-Voice': voice },
  })

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (request.method !== 'POST') return fail(405, 'Use POST')

  const body = await request.json().catch(() => null)
  const character = body?.character as Character
  if (!Object.hasOwn(LINES, character) || typeof body?.text !== 'string') return fail(400, 'Bad request')

  const text = normalize(body.text)
  if (!LINES[character].some((line) => normalize(line) === text)) return fail(403, 'This line is not registered')

  const model = Deno.env.get('OPENROUTER_TTS_MODEL')?.trim() || DEFAULT_MODEL
  // 유료 모델로는 절대 호출하지 않습니다.
  if (!model.endsWith(':free')) return fail(500, 'Only :free models are allowed')

  const voice = Deno.env.get(`OPENROUTER_TTS_VOICE_${character.toUpperCase()}`)?.trim() || ''
  const instructions = INSTRUCTIONS[character]
  const voiceLabel = voice ? 'custom' : 'default'
  const path = `${character}/${await sha256([CACHE_VERSION, model, voice, instructions, text].join('|'))}.mp3`

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const storage = serviceKey ? createClient(Deno.env.get('SUPABASE_URL')!, serviceKey).storage : null

  if (storage) {
    const { data } = await storage.from(BUCKET).download(path)
    if (data) return audioResponse(data, 'hit', voiceLabel)
  }

  const apiKey = Deno.env.get('OPENROUTER_API_KEY')
  if (!apiKey) return fail(500, 'OPENROUTER_API_KEY secret is not set')

  const callOpenRouter = (extra: Record<string, string>) =>
    fetch('https://openrouter.ai/api/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, input: text, response_format: 'mp3', ...extra }),
    })

  // 옵션이 거절되면(400) 말투 안내 → 음성 ID 순서로 빼고 다시 시도합니다.
  let result = await callOpenRouter(voice ? { voice, instructions } : { instructions })
  if (result.status === 400) result = await callOpenRouter(voice ? { voice } : {})
  let voiceRejected = false
  if (result.status === 400 && voice) {
    voiceRejected = true
    result = await callOpenRouter({})
  }

  if (!result.ok) {
    const detail = (await result.text()).slice(0, 200)
    console.error('OpenRouter error', result.status, detail)
    return fail(result.status === 429 ? 429 : 502, `OpenRouter ${result.status}: ${detail}`)
  }
  if (!result.headers.get('Content-Type')?.startsWith('audio/')) return fail(502, 'OpenRouter did not return audio')

  const audio = await result.arrayBuffer()

  // 거절된 음성 ID의 결과는 저장하지 않습니다. 저장에 실패해도 음성은 돌려줍니다.
  if (storage && !voiceRejected) {
    const upload = () => storage.from(BUCKET).upload(path, audio, { contentType: 'audio/mpeg', upsert: true })
    let { error } = await upload()
    if (error) {
      await storage.createBucket(BUCKET, { public: false })
      ;({ error } = await upload())
    }
    if (error) console.error('Cache upload failed', error.message)
  }

  return audioResponse(audio, 'miss', voiceRejected ? 'rejected' : voiceLabel)
})
