export interface Coordinate {
  x: number;
  y: number;
}

export interface Defender {
  id: string;
  name: string;
  number: number;
  x: number;
  y: number;
  radius: number; // Defensive coverage radius
}

export interface Scenario {
  id: string;
  title: string;
  opponent: string;
  opponentFlag: string;
  myFlag: string;
  description: string;
  playerName: string;
  playerNumber: number;
  playerStart: Coordinate;
  defenders: Defender[];
  goalZone: {
    x: number;
    yMin: number;
    yMax: number;
  };
  optimalParams: {
    m: number;
    n: number;
  };
  hint: string;
  difficulty: '쉬움' | '보통' | '어려움';
  type: '돌파' | '패스';
}

export interface MatchState {
  id: string;
  opponent: string;
  opponentFlag: string;
  difficulty: '쉬움' | '보통' | '어려움';
  status: '대기중' | '승리' | '무승부' | '패배';
  scoreUser?: number;
  scoreOpponent?: number;
  xGRecord?: number;
  played: boolean;
}
