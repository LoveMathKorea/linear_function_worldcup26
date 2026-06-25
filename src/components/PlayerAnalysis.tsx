import React, { useState } from 'react';
import { User, Activity, Target, Compass, Award, Star, TrendingUp, Info } from 'lucide-react';

interface Player {
  id: string;
  name: string;
  position: string;
  number: number;
  club: string;
  birthdate: string;
  foot: string;
  playstyle: string;
  linearEquation: string;
  mValue: number;
  nValue: number;
  stats: {
    pace: number;
    shooting: number;
    passing: number;
    dribbling: number;
    defending: number;
    physicality: number;
  };
  scenariosDescription: string;
}

const PLAYERS: Player[] = [
  {
    id: 'son',
    name: '손흥민',
    position: 'FW (포워드 / 좌측 윙어)',
    number: 7,
    club: '토트넘 홋스퍼 FC',
    birthdate: '1992년 7월 8일',
    foot: '양발잡이 (오른발 선호)',
    playstyle: '공간 침투 후 감아차기 및 강력한 역습 레이드',
    linearEquation: 'y = -0.31x + 81.2',
    mValue: -0.31,
    nValue: 81.2,
    stats: {
      pace: 93,
      shooting: 90,
      passing: 84,
      dribbling: 87,
      defending: 42,
      physicality: 70
    },
    scenariosDescription: '음의 기울기(기울기 m < 0)를 활용하여 좌측 윙 포지션(높은 y값)에서 중앙 박스 내부(낮은 y값)로 대각선으로 침투하며 수비수를 가로지르는 예리한 슈팅 라인을 설계하기에 최적화되어 있습니다.'
  },
  {
    id: 'lee',
    name: '이강인',
    position: 'MF (미드필더 / 중앙 플레이메이커)',
    number: 18,
    club: '파리 생제르맹 FC',
    birthdate: '2001년 2월 19일',
    foot: '왼발잡이',
    playstyle: '정교한 패스마스터, 넓은 시야 및 탈압박 프리킥',
    linearEquation: 'y = -0.35x + 60.5',
    mValue: -0.35,
    nValue: 60.5,
    stats: {
      pace: 80,
      shooting: 83,
      passing: 91,
      dribbling: 89,
      defending: 53,
      physicality: 68
    },
    scenariosDescription: '정밀한 중거리 패스에 강점을 보입니다. 수비벽 사이를 관통하는 정교한 1차함수 직선 궤적을 예측하여 박스 내부 침투 공격수에게 택배 스루패스를 연결해 득점 찬스를 창출합니다.'
  },
  {
    id: 'hwang',
    name: '황희찬',
    position: 'FW (포워드 / 우측 윙어)',
    number: 11,
    club: '울버햄튼 원더러스 FC',
    birthdate: '1996년 1월 26일',
    foot: '오른발잡이',
    playstyle: '저돌적인 돌파, 힘 있는 가속 및 대각선 컷인 슈팅',
    linearEquation: 'y = 0.43x + 10.7',
    mValue: 0.43,
    nValue: 10.7,
    stats: {
      pace: 89,
      shooting: 84,
      passing: 78,
      dribbling: 85,
      defending: 38,
      physicality: 82
    },
    scenariosDescription: '양의 기울기(기울기 m > 0)를 지닌 직선 궤적이 주특기입니다. 우측 하단 구석(낮은 y값)에서 빠른 피지컬 스피드로 수비수들을 돌파하며 중앙 골문 방향(높은 y값)으로 감아 치는 파워 레이드를 보여줍니다.'
  }
];

export default function PlayerAnalysis() {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('son');

  const player = PLAYERS.find(p => p.id === selectedPlayerId) || PLAYERS[0];

  // Radar/Polygon path calculations or simple bar stats
  const statLabels: { [key: string]: string } = {
    pace: '스피드 (PAC)',
    shooting: '슈팅력 (SHO)',
    passing: '패스 (PAS)',
    dribbling: '드리블 (DRI)',
    defending: '수비력 (DEF)',
    physicality: '피지컬 (PHY)'
  };

  // Trajectory points for visualization
  const getTrajectoryPoints = () => {
    const points = [];
    const startX = player.id === 'son' ? 20 : player.id === 'lee' ? 30 : 10;
    const endX = 100;
    const step = (endX - startX) / 10;
    for (let i = 0; i <= 10; i++) {
      const x = startX + step * i;
      const y = player.mValue * x + player.nValue;
      points.push({ x, y });
    }
    return points;
  };

  const trajectory = getTrajectoryPoints();

  return (
    <div className="space-y-6">
      {/* Intro block */}
      <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" /> 국가대표 선수별 수학적 전술 정밀 분석 (Player Math Metrics)
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          2026년 월드컵 국가대표팀의 주축 선수들은 경기장 내에서 고유한 일차함수 궤적 패턴을 갖습니다. 
          각 선수의 스타일, 기하학적 돌파 양상, 스루패스 지표를 기하분석 데이터로 확인하세요.
        </p>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Player selection sidebar & Profile Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-4 shadow-lg space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-2 px-1">분석 대상 선수 선택</span>
            <div className="flex flex-col gap-2">
              {PLAYERS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlayerId(p.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    p.id === selectedPlayerId
                      ? 'bg-slate-900/80 border-emerald-500/50 text-white shadow-md'
                      : 'bg-transparent border-transparent hover:bg-slate-800/40 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold font-mono text-sm ${
                    p.id === selectedPlayerId ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-500'
                  }`}>
                    #{p.number}
                  </div>
                  <div>
                    <span className="text-sm font-bold block">{p.name}</span>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">{p.position}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Profile Card */}
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-emerald-400 font-mono tracking-wider block">NATIONAL PROFILE</span>
                <h3 className="text-base font-bold text-white">{player.name}</h3>
              </div>
            </div>

            <div className="space-y-2 text-xs font-sans">
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">포지션</span>
                <span className="font-semibold text-white">{player.position}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">등번호</span>
                <span className="font-mono font-semibold text-emerald-400">No. {player.number}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">소속 구단</span>
                <span className="font-semibold text-white">{player.club}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">생년월일</span>
                <span className="font-semibold text-white">{player.birthdate}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">선호하는 발</span>
                <span className="font-semibold text-white">{player.foot}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400 font-mono">기하학 시그니처</span>
                <span className="font-mono font-bold text-amber-400">{player.linearEquation}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Visualization & Deep metrics */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">{player.name} 선수의 수학적 이동 경로 시각화</h3>
                <p className="text-xs text-slate-400">시그니처 직선 방정식: <span className="font-mono font-bold text-emerald-400">{player.linearEquation}</span></p>
              </div>
              <span className="px-2.5 py-1 bg-slate-900/60 text-slate-300 font-mono rounded border border-slate-800 text-[10px]">
                X-RANGE: {player.id === 'son' ? '20m → 100m' : player.id === 'lee' ? '30m → 100m' : '10m → 100m'}
              </span>
            </div>

            {/* Simulated Pitch Trajectory Miniature */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col items-center relative overflow-hidden">
              <div className="w-full text-center text-[10px] font-mono text-slate-500 mb-2">
                2026 WORLD CUP TACTICAL MAP • PITCH 100m x 80m
              </div>

              {/* Minimal SVG Pitch */}
              <div className="w-full h-48 relative border border-slate-800 bg-[#0f2416] rounded-lg">
                {/* Grass stripes */}
                <div className="absolute inset-0 flex justify-between pointer-events-none opacity-10">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className={`h-full flex-1 ${i % 2 === 0 ? 'bg-black' : 'bg-transparent'}`} />
                  ))}
                </div>
                
                {/* Goal post drawing */}
                <div className="absolute top-[37.5%] bottom-[37.5%] right-0 w-1 bg-emerald-400" />

                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 80" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="50" y1="0" x2="50" y2="80" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
                  <circle cx="50" cy="40" r="10" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" fill="none" />

                  {/* Start Point */}
                  <circle 
                    cx={trajectory[0]?.x} 
                    cy={80 - trajectory[0]?.y} 
                    r="2" 
                    fill="#3b82f6" 
                    stroke="#ffffff" 
                    strokeWidth="0.5" 
                  />
                  
                  {/* Trajectory line */}
                  <path
                    d={`M ${trajectory.map(p => `${p.x} ${80 - p.y}`).join(' L ')}`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="2, 2"
                  />

                  {/* Shaded Area of Attack */}
                  <polygon
                    points={`${trajectory[0]?.x},${80 - (trajectory[0]?.y + 4)} 100,${80 - (trajectory[trajectory.length - 1].y + 4)} 100,${80 - (trajectory[trajectory.length - 1].y - 4)} ${trajectory[0]?.x},${80 - (trajectory[0]?.y - 4)}`}
                    fill="rgba(245, 158, 11, 0.05)"
                  />

                  {/* End Point */}
                  <circle 
                    cx="100" 
                    cy={80 - trajectory[trajectory.length - 1].y} 
                    r="2.5" 
                    fill="#10b981" 
                    stroke="#ffffff" 
                    strokeWidth="0.5" 
                  />

                  {/* Direction arrow */}
                  <path 
                    d={`M 97 ${80 - trajectory[trajectory.length - 1].y - 1.5} L 100 ${80 - trajectory[trajectory.length - 1].y} L 97 ${80 - trajectory[trajectory.length - 1].y + 1.5} Z`} 
                    fill="#10b981" 
                  />
                </svg>

                {/* Legend Overlay */}
                <div className="absolute bottom-2 left-2 flex gap-3 text-[9px] font-mono text-slate-400 bg-slate-950/95 px-2 py-1 rounded border border-slate-800">
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>시작 위치</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>시그니처 함수</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>슈팅/패스 타겟</span>
                </div>
              </div>

              {/* Math insight */}
              <div className="mt-3 text-center text-xs text-slate-300">
                <span className="text-amber-400 font-bold">X=100m</span> 지점에서 최종 높이 <span className="text-emerald-400 font-bold font-mono">Y = {(player.mValue * 100 + player.nValue).toFixed(1)}m</span> 골망 구역 안으로 안착하는 정교한 슈팅 각도입니다.
              </div>
            </div>

            {/* Numerical Coordinates Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/80">
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold mb-2">
                  <Compass className="w-4 h-4 text-emerald-400" />
                  좌표 지표 데이터 (Coordinate Data)
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 pr-1 text-[11px] font-mono">
                  <div className="grid grid-cols-3 text-slate-500 pb-1 border-b border-slate-800">
                    <div>위치 (X)</div>
                    <div className="text-center">기댓값 (Y)</div>
                    <div className="text-right">오차 한계</div>
                  </div>
                  {trajectory.filter((_, idx) => idx % 2 === 0).map((pt, i) => (
                    <div key={i} className="grid grid-cols-3 text-slate-300 py-0.5">
                      <div>{pt.x.toFixed(0)}m</div>
                      <div className="text-center text-amber-400">{pt.y.toFixed(1)}m</div>
                      <div className="text-right text-slate-500">± 1.2m</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic expected result highlights */}
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold mb-2">
                    <Star className="w-4 h-4 text-emerald-400" />
                    시뮬레이션 기반 기댓값 (Expected Metrics)
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">예상 득점 전환율 (xG)</span>
                      <span className="text-emerald-400 font-bold font-mono text-sm">82% ~ 95%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">수비 차단 확률 회피성</span>
                      <span className="text-emerald-400 font-bold font-mono">상 (Superior)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">골대 정밀 조준도</span>
                      <span className="text-emerald-400 font-bold font-mono">98.2%</span>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2 mt-2">
                  * 위 데이터는 기울기 오차 범위를 최소화한 수학적 시뮬레이션 기반 전술 분석 결과입니다.
                </div>
              </div>
            </div>

            {/* Playstyle & Tactical explanation */}
            <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-800/80 flex gap-3">
              <Info className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-white block mb-1">전술적 가이드라인</span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {player.scenariosDescription}
                </p>
              </div>
            </div>

            {/* Visual Stats Bar charts */}
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold mb-3 uppercase tracking-wider font-mono">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> PHYSICAL & TECHNICAL SKILL MATRIX
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5">
                {Object.entries(player.stats).map(([key, val]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">{statLabels[key]}</span>
                      <span className="font-mono font-bold text-white">{val} / 100</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
