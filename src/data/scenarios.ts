import { Scenario } from '../types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'sc_canada',
    title: '캐나다전 수비벽 돌파 슈팅',
    opponent: '캐나다',
    opponentFlag: '🇨🇦',
    myFlag: '🇰🇷',
    difficulty: '쉬움',
    type: '돌파',
    playerName: '손흥민',
    playerNumber: 7,
    description: '좌측 측면에서 수비 라인을 무너뜨리고 박스 안쪽의 득점 찬스로 이어지는 슈팅 궤적을 그리세요. 수비수를 피해 득점 구역 안으로 공을 보내야 합니다.',
    playerStart: { x: 20, y: 75 }, // x: 20m, y: 75m (좌측 윙어 위치)
    defenders: [
      { id: 'can_def_1', name: '밀러', number: 4, x: 55, y: 58, radius: 10 }
    ],
    goalZone: {
      x: 100,
      yMin: 40,
      yMax: 55
    },
    optimalParams: {
      m: -0.31,
      n: 81.2
    },
    hint: '시작점 (20, 75)을 지나므로 대략 n = 75 - 20m 관계가 성립합니다. 기울기 m을 약 -0.3 정도로 낮추어 수비수 밀러(y=58)의 위쪽을 비껴가고 골망(y=45) 흔들어보세요.'
  },
  {
    id: 'sc_croatia',
    title: '크로아티아전 택배 스루패스',
    opponent: '크로아티아',
    opponentFlag: '🇭🇷',
    myFlag: '🇰🇷',
    difficulty: '보통',
    type: '패스',
    playerName: '이강인',
    playerNumber: 18,
    description: '중원 지역에서 침투하는 격수를 향해 크로아티아의 견고한 미드필더 수비수 두 명 사이를 정확히 꿰뚫는 일차함수 패스 라인을 계산하세요.',
    playerStart: { x: 30, y: 50 }, // 중앙 미드필더
    defenders: [
      { id: 'cro_def_1', name: '브로조비치', number: 11, x: 55, y: 46, radius: 8 },
      { id: 'cro_def_2', name: '그바르디올', number: 4, x: 75, y: 36, radius: 9 }
    ],
    goalZone: {
      x: 95,
      yMin: 22,
      yMax: 32
    },
    optimalParams: {
      m: -0.35,
      n: 60.5
    },
    hint: '두 수비수 브로조비치(55, 46)와 그바르디올(75, 36) 사이의 틈새를 찾아야 합니다. 기울기 m을 약 -0.34에서 -0.37 사이로 미세 조정하여 패스 길을 뚫으세요.'
  },
  {
    id: 'sc_portugal',
    title: '포르투갈전 극적 결승골 역습',
    opponent: '포르투갈',
    opponentFlag: '🇵🇹',
    myFlag: '🇰🇷',
    difficulty: '어려움',
    type: '돌파',
    playerName: '황희찬',
    playerNumber: 11,
    description: '우측 우회 라인에서 시작해 안쪽으로 치고 들어오는 대각선 돌파 경로입니다. 전방 수비 압박을 피해 골대 상단 구석으로 정교한 감아차기 궤적을 설계하세요.',
    playerStart: { x: 10, y: 15 }, // 우측 하단
    defenders: [
      { id: 'por_def_1', name: '페페', number: 3, x: 45, y: 32, radius: 11 },
      { id: 'por_def_2', name: '디아스', number: 4, x: 75, y: 44, radius: 10 }
    ],
    goalZone: {
      x: 100,
      yMin: 50,
      yMax: 60
    },
    optimalParams: {
      m: 0.43,
      n: 10.7
    },
    hint: '우상향하는 기울기(m > 0)가 필요합니다. 시작점 (10, 15)을 거쳐 페페(45, 32)와 디아스(75, 44) 사이를 가로지르려면 기울기 m을 약 0.43 전후로 세밀하게 맞추어야 합니다.'
  }
];

export const INITIAL_MATCH_STATES = [
  { id: 'sc_canada', opponent: '캐나다', opponentFlag: '🇨🇦', difficulty: '쉬움' as const, status: '대기중' as const, played: false },
  { id: 'sc_croatia', opponent: '크로아티아', opponentFlag: '🇭🇷', difficulty: '보통' as const, status: '대기중' as const, played: false },
  { id: 'sc_portugal', opponent: '포르투갈', opponentFlag: '🇵🇹', difficulty: '어려움' as const, status: '대기중' as const, played: false }
];
