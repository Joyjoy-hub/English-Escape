export type CountryMapPin = {
  id: string
  en: string
  tagline: string
  blurb: string
  landmark: string
  /** 지도 가로 위치. 0~100 */
  x: number
  /** 지도 세로 위치. 0~100 */
  y: number
}

export const countryMapPins: CountryMapPin[] = [
  {
    id: 'canada',
    en: 'Canada',
    tagline: '북미의 넓은 자연',
    blurb: 'Start your trip in English among great nature and friendly cities.',
    landmark: '/landmarks/canada.jpg',
    x: 24,
    y: 34,
  },
  {
    id: 'united-states',
    en: 'United States',
    tagline: '다양한 도시의 영어',
    blurb: 'From New York to the West Coast, discover real American English.',
    landmark: '/landmarks/united-states.jpg',
    x: 28,
    y: 46,
  },
  {
    id: 'ireland',
    en: 'Ireland',
    tagline: '초록 섬의 이야기',
    blurb: 'Learn warm Irish English through everyday travel scenes.',
    landmark: '/landmarks/ireland.jpg',
    x: 45,
    y: 38,
  },
  {
    id: 'united-kingdom',
    en: 'United Kingdom',
    tagline: '클래식 브리티시',
    blurb: 'Get ready for London with British expressions.',
    landmark: '/landmarks/united-kingdom.jpg',
    x: 49,
    y: 32,
  },
  {
    id: 'singapore',
    en: 'Singapore',
    tagline: '아시아의 허브',
    blurb: 'Practice useful English in a city of many cultures.',
    landmark: '/landmarks/singapore.jpg',
    x: 66,
    y: 52,
  },
  {
    id: 'australia',
    en: 'Australia',
    tagline: '남반구의 모험',
    blurb: 'Learn the Aussie accent and handy travel phrases.',
    landmark: '/landmarks/australia.jpg',
    x: 74,
    y: 62,
  },
  {
    id: 'new-zealand',
    en: 'New Zealand',
    tagline: '모험이 기다려요',
    blurb: 'Take on the New Zealand mission, starting at immigration.',
    landmark: '/landmarks/new-zealand.jpg',
    x: 80,
    y: 70,
  },
]
