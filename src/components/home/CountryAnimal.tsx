import type { ReactNode } from 'react'

/** 장소 선택 화면의 나라별 대표 동물 그림. 키는 나라의 영어 이름입니다. */

const EYE = '#2b1b10'
const BLUSH = '#e58b7b'

function Eyes({ left, right, y }: { left: number; right: number; y: number }) {
  return (
    <>
      <circle cx={left} cy={y} r="2.6" fill={EYE} />
      <circle cx={right} cy={y} r="2.6" fill={EYE} />
      <circle cx={left + 0.9} cy={y - 0.9} r="0.9" fill="#fff" />
      <circle cx={right + 0.9} cy={y - 0.9} r="0.9" fill="#fff" />
    </>
  )
}

function Cheeks({ left, right, y }: { left: number; right: number; y: number }) {
  return (
    <>
      <ellipse cx={left} cy={y} rx="3.4" ry="2.1" fill={BLUSH} />
      <ellipse cx={right} cy={y} rx="3.4" ry="2.1" fill={BLUSH} />
    </>
  )
}

/** 뉴질랜드: 키위새 */
function Kiwi() {
  return (
    <>
      <path d="M24 47v9m-4 0h8M38 47v9m-4 0h8" stroke="#c98a3d" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="27" cy="33" rx="21" ry="17" fill="#8a5a36" />
      <circle cx="40" cy="23" r="12" fill="#9c6a42" />
      <path d="M49 26Q58 31 62 45Q53 38 46 32Z" fill="#e3b071" />
      <circle cx="43" cy="20" r="2.6" fill={EYE} />
      <circle cx="44" cy="19" r="0.9" fill="#fff" />
      <ellipse cx="39" cy="27" rx="3.2" ry="2" fill={BLUSH} />
      <path d="M13 31q5 7 14 6M15 39q5 5 12 4" stroke="#6d4426" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  )
}

/** 호주: 캥거루 (긴 꼬리, 큰 뒷발, 주머니 속 아기) */
function Kangaroo() {
  return (
    <>
      <path d="M27 40Q18 56 2 57Q1 62 8 61Q26 61 36 52Z" fill="#b06f3c" />
      <path d="M33 9Q28 -1 33 0Q39 2 39 11Z" fill="#c07d48" />
      <path d="M42 10Q45 0 50 1Q52 6 47 14Z" fill="#c07d48" />
      <path d="M34 8Q32 3 34 3Q37 4 37 9ZM44 10Q46 4 48 4Q49 7 46 12Z" fill="#f2c4a8" />
      <path d="M33 22Q22 32 24 46Q26 58 38 55Q48 52 47 36L45 22Z" fill="#cf8c54" />
      <circle cx="41" cy="18" r="11" fill="#cf8c54" />
      <path d="M46 14Q60 17 60 22Q58 28 46 27Z" fill="#cf8c54" />
      <ellipse cx="58" cy="21" rx="3" ry="2.6" fill={EYE} />
      <path d="M48 25q4 2 8 0" stroke={EYE} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <circle cx="43" cy="16" r="2.6" fill={EYE} />
      <circle cx="44" cy="15" r="0.9" fill="#fff" />
      <ellipse cx="41" cy="23" rx="3.2" ry="2" fill={BLUSH} />
      <ellipse cx="29" cy="49" rx="10" ry="9" fill="#bd7a44" />
      <path d="M28 55Q40 52 50 57Q51 61 45 60H30Z" fill="#a86a38" />
      <ellipse cx="41" cy="43" rx="6.5" ry="9" fill="#f3d9b4" />
      <circle cx="42" cy="38" r="4.2" fill="#d99a63" />
      <path d="M39 35l-1-4 4 3ZM45 35l2-4 0 5Z" fill="#d99a63" />
      <circle cx="40.8" cy="38" r="0.9" fill={EYE} />
      <circle cx="44" cy="38" r="0.9" fill={EYE} />
      <path d="M34 41Q41 47 49 41Q49 53 41 53Q34 52 34 41Z" fill="#e0ad7c" />
      <path d="M43 31q7 1 8 7" stroke="#a86a38" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  )
}

/** 미국: 흰머리수리 */
function Eagle() {
  return (
    <>
      <path d="M8 62Q10 40 32 40Q54 40 56 62Z" fill="#5b3a26" />
      <path d="M13 27Q13 6 32 6Q51 6 51 27Q51 40 47 50L42 45L37 52L32 46L27 52L22 45L17 50Q13 40 13 27Z" fill="#fffdf6" stroke="#d8c8a6" strokeWidth="1.2" />
      <path d="M18 19l10 4M46 19l-10 4" stroke="#8a6a3a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <Eyes left={23} right={41} y={26} />
      <path d="M26 30Q32 26 38 30Q39 41 32 45Q33 39 29 37Q25 35 26 30Z" fill="#f0b02e" stroke="#c98a1a" strokeWidth="1" />
      <Cheeks left={19} right={45} y={33} />
    </>
  )
}

/** 영국·싱가포르: 사자 (영국은 왕관, 싱가포르는 나라꽃 난초) */
function Lion({ item }: { item: 'crown' | 'orchid' }) {
  return (
    <>
      {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((angle) => (
        <circle
          key={angle}
          cx={32 + 19 * Math.cos((angle * Math.PI) / 180)}
          cy={36 + 19 * Math.sin((angle * Math.PI) / 180)}
          r="9"
          fill="#b86a24"
        />
      ))}
      <circle cx="32" cy="36" r="21" fill="#b86a24" />
      <circle cx="18" cy="24" r="5.5" fill="#eeb65a" />
      <circle cx="46" cy="24" r="5.5" fill="#eeb65a" />
      <circle cx="32" cy="37" r="17" fill="#f2c36b" />
      <ellipse cx="32" cy="45" rx="9" ry="7" fill="#fbe6bd" />
      <path d="M28.5 40h7L32 44Z" fill="#7a3d22" />
      <path d="M32 44v3M27.5 47q4.5 4 9 0" stroke={EYE} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <Eyes left={25} right={39} y={34} />
      <Cheeks left={20} right={44} y={42} />
      {item === 'crown' ? (
        <path d="M21 17L19 3l8 6 5-8 5 8 8-6-2 14Z" fill="#f4cf45" stroke="#a97b12" strokeWidth="1.4" strokeLinejoin="round" />
      ) : (
        <g transform="translate(47 14)">
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="0" cy="-6" rx="3.8" ry="6" fill="#b4559f" transform={`rotate(${angle})`} />
          ))}
          <circle r="3" fill="#f4cf45" />
        </g>
      )}
    </>
  )
}

/** 캐나다: 비버 */
function Beaver() {
  return (
    <>
      <circle cx="15" cy="17" r="7" fill="#7d4f30" />
      <circle cx="49" cy="17" r="7" fill="#7d4f30" />
      <circle cx="15" cy="17" r="3.4" fill="#d99c80" />
      <circle cx="49" cy="17" r="3.4" fill="#d99c80" />
      <ellipse cx="32" cy="35" rx="23" ry="22" fill="#8f5b37" />
      <ellipse cx="32" cy="44" rx="13" ry="9.5" fill="#e9c79c" />
      <ellipse cx="32" cy="38" rx="5" ry="3.4" fill={EYE} />
      <path d="M32 41v5M25 45q3.5 3 7 1q3.5 2 7-1" stroke={EYE} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M27.5 48h4.5v9h-4.5ZM32 48h4.5v9H32Z" fill="#fffdf6" stroke="#8a6a3a" strokeWidth="1" strokeLinejoin="round" />
      <Eyes left={22} right={42} y={29} />
      <Cheeks left={17} right={47} y={39} />
    </>
  )
}

/** 아일랜드: 아일랜드 산토끼 */
function Hare() {
  return (
    <>
      <ellipse cx="23" cy="17" rx="6.5" ry="16" fill="#a98a66" transform="rotate(-12 23 17)" />
      <ellipse cx="41" cy="17" rx="6.5" ry="16" fill="#a98a66" transform="rotate(12 41 17)" />
      <ellipse cx="23" cy="18" rx="3" ry="11" fill="#f0c0b0" transform="rotate(-12 23 18)" />
      <ellipse cx="41" cy="18" rx="3" ry="11" fill="#f0c0b0" transform="rotate(12 41 18)" />
      <ellipse cx="32" cy="42" rx="20" ry="18" fill="#b89873" />
      <ellipse cx="32" cy="49" rx="10" ry="8" fill="#f6e8d2" />
      <path d="M29 44h6l-3 3.5Z" fill="#8a4a3a" />
      <path d="M32 47.500v3M27.5 51q4.5 3.5 9 0" stroke={EYE} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M22 48l-12-2M22 51l-11 3M42 48l12-2M42 51l11 3" stroke="#6d5238" strokeWidth="1" strokeLinecap="round" fill="none" />
      <Eyes left={24} right={40} y={38} />
      <Cheeks left={19} right={45} y={45} />
    </>
  )
}

const ANIMALS: Record<string, { label: string; art: () => ReactNode }> = {
  'New Zealand': { label: 'Kiwi bird', art: () => <Kiwi /> },
  Australia: { label: 'Kangaroo', art: () => <Kangaroo /> },
  'United States': { label: 'Bald eagle', art: () => <Eagle /> },
  'United Kingdom': { label: 'Lion with a crown', art: () => <Lion item="crown" /> },
  Canada: { label: 'Beaver', art: () => <Beaver /> },
  Ireland: { label: 'Irish hare', art: () => <Hare /> },
  Singapore: { label: 'Lion with an orchid', art: () => <Lion item="orchid" /> },
}

export function CountryAnimal({ countryName }: { countryName: string }) {
  const animal = ANIMALS[countryName]
  if (!animal) return null
  return (
    <svg className="visa-animal" viewBox="0 0 64 64" role="img" aria-label={animal.label}>
      <ellipse cx="32" cy="60" rx="20" ry="3.5" fill="rgba(80,50,20,0.18)" />
      {animal.art()}
    </svg>
  )
}
