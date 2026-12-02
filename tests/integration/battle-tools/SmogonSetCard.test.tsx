import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SmogonSetCard } from '@/features/battle-tools/components/SmogonSetCard'
import type { SmogonSet } from '@/features/battle-tools/model/smogon'

const candidate: SmogonSet = {
  name: 'TankChomp',
  moves: [['Earthquake', 'Swords Dance'], ['Hidden Power Ice']],
  abilities: ['Rough Skin'],
  items: ['Rocky Helmet', 'Leftovers'],
  natures: ['Impish', 'Jolly'],
  evs: [{ hp: 248, def: 204, spe: 56 }],
  ivs: [],
}

describe('실전 세팅의 기술·특성·성격·도구 한국어 표시 (TASK-025 / TC-06·08)', () => {
  it('모든 이름 후보를 번역하고 세팅명과 원본 데이터를 유지한다', () => {
    const original = JSON.stringify(candidate)
    render(<SmogonSetCard set={candidate} />)
    const card = within(screen.getByRole('article', { name: 'TankChomp' }))
    for (const label of ['지진', '칼춤', '잠재파워 (얼음)', '까칠한피부', '울퉁불퉁멧', '먹다남은음식', '장난꾸러기', '명랑']) {
      expect(card.getByText(label, { exact: true })).toHaveAttribute('lang', 'ko')
    }
    for (const label of ['TankChomp']) {
      expect(card.getByText(label, { exact: true })).toHaveAttribute('lang', 'en')
    }
    expect(card.getByText('지진').parentElement).toHaveTextContent('지진 또는 칼춤')
    expect(card.getByText('HP 248 / 방어 204 / 스피드 56')).toBeInTheDocument()
    expect(JSON.stringify(candidate)).toBe(original)
  })

  it('최신 기술과 특성 후보·구두점이 있는 이름도 같은 API 이름으로 표시한다', () => {
    render(<SmogonSetCard set={{ ...candidate,
      moves: [['Matcha Gotcha', 'Hidden Power [Fire]']],
      abilities: ['Intimidate', 'As One (Glastrier)'],
    }} />)
    for (const label of ['휘적휘적포', '잠재파워 (불꽃)', '위협', '혼연일체']) {
      expect(screen.getByText(label, { exact: true })).toHaveAttribute('lang', 'ko')
    }
  })

  it('미확인 이름과 한국어가 검증되지 않은 도구는 원문으로 남긴다', () => {
    render(<SmogonSetCard set={{ ...candidate,
      moves: [['Unmapped Move', 'Hidden Power Cosmic', 'constructor']],
      abilities: ['Unmapped Ability'],
      items: ['Unmapped Item', 'God Stone'],
      natures: ['Unmapped Nature'],
    }} />)
    for (const label of ['Unmapped Move', 'Hidden Power Cosmic', 'constructor', 'Unmapped Ability', 'Unmapped Item', 'God Stone', 'Unmapped Nature']) {
      expect(screen.getByText(label, { exact: true })).toHaveAttribute('lang', 'en')
    }
  })

  it('성격·도구의 복수 후보와 최신 도구도 한국어로 표시한다', () => {
    render(<SmogonSetCard set={{ ...candidate,
      items: ['Loaded Dice', 'Focus Sash', 'Booster Energy'],
      natures: ['Jolly', 'Adamant', 'Timid', 'Modest'],
    }} />)
    for (const label of ['속임수주사위', '기합의띠', '부스트에너지', '명랑', '고집', '겁쟁이', '조심']) {
      expect(screen.getByText(label, { exact: true })).toHaveAttribute('lang', 'ko')
    }
    expect(screen.getByText('명랑').parentElement).toHaveTextContent('명랑 또는 고집 또는 겁쟁이 또는 조심')
  })

  it('도구 없음·Z크리스털 별칭·로셀열매와 API 누락 보충 이름을 표시한다', () => {
    render(<SmogonSetCard set={{ ...candidate,
      items: ['No Item', 'Firium Z', 'firium-z--held', 'firium-z--bag', 'Roseli Berry', 'Grass Mail', 'Devon Goods'],
    }} />)
    for (const label of ['도구 없음', '로셀열매', '잔디메일', '데봉화물']) {
      expect(screen.getByText(label, { exact: true })).toHaveAttribute('lang', 'ko')
    }
    expect(screen.getAllByText('불꽃Z', { exact: true })).toHaveLength(3)
    for (const label of screen.getAllByText('불꽃Z', { exact: true })) expect(label).toHaveAttribute('lang', 'ko')
  })
})
