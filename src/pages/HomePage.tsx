import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { PassportSelect } from '../components/home/PassportSelect'
import { PlaceSelect } from '../components/home/PlaceSelect'
import { countryMapPins } from '../data/countryMap'
import { destinations } from '../data/destinations'
import { isMissionUnlocked, missions } from '../data/missions'
import { useGameStore } from '../store/gameStore'
import { useProgressStore } from '../store/progressStore'
import type { Destination, Mission } from '../types/mission'
import './HomePage.css'

function missionFor(countryId: string, placeId: string, completedMissionIds: string[]): Mission | null {
  const mission = missions.find((item) => item.country.id === countryId && item.place.id === placeId)
  return mission && isMissionUnlocked(mission, completedMissionIds) ? mission : null
}

export function HomePage() {
  const navigate = useNavigate()
  const startMission = useGameStore((state) => state.startMission)
  const completedMissionIds = useProgressStore((state) => state.completedMissionIds)
  const goToStep = useGameStore((state) => state.goToStep)
  // 학습 화면에서 돌아올 때는 나라 선택을 건너뛰고 장소 선택부터 보여 줍니다.
  const returnCountryId = (useLocation().state as { countryId?: string } | null)?.countryId ?? null
  const [countryId, setCountryId] = useState<string | null>(returnCountryId)
  const [focusedCountryId, setFocusedCountryId] = useState(returnCountryId ?? 'new-zealand')
  const country = destinations.countries.find((item) => item.id === countryId) ?? null
  const countryPin = countryMapPins.find((pin) => pin.id === countryId) ?? null
  function chooseCountry(nextCountryId: string) {
    setCountryId(nextCountryId)
  }

  function choosePlace(place: Destination) {
    if (!country) return
    const mission = missionFor(country.id, place.id, completedMissionIds)
    if (!mission) return
    startMission(mission)
    goToStep('learn')
    if (useGameStore.getState().step === 'learn') {
      navigate('/learn')
    }
  }

  if (!country) {
    return (
      <PassportSelect selectedId={focusedCountryId} onSelect={setFocusedCountryId} onConfirm={chooseCountry} />
    )
  }

  return (
    <PlaceSelect
      countryName={countryPin?.en ?? country.id}
      places={destinations.places}
      isOpen={(placeId) => missionFor(country.id, placeId, completedMissionIds) !== null}
      onBack={() => setCountryId(null)}
      onConfirm={choosePlace}
    />
  )
}
