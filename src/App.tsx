import React, { useState, useEffect } from 'react';
import { Trophy, Compass, BookOpen, AlertCircle, RefreshCw, X, Play, Sparkles, CheckCircle2, ChevronRight, History, User, Share2 } from 'lucide-react';
import { SCENARIOS, INITIAL_MATCH_STATES } from './data/scenarios';
import { MatchState, Scenario } from './types';
import TournamentDashboard from './components/TournamentDashboard';
import PitchSimulator from './components/PitchSimulator';
import MathExplainer from './components/MathExplainer';
import PlayerAnalysis from './components/PlayerAnalysis';

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulation' | 'players' | 'vault'>('simulation');
  const [vaultSimulations, setVaultSimulations] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load state from localStorage or initial defaults
  const [matchStates, setMatchStates] = useState<MatchState[]>(() => {
    const saved = localStorage.getItem('worldcup_linear_campaign');
    return saved ? JSON.parse(saved) : INITIAL_MATCH_STATES;
  });

  const [currentScenarioId, setCurrentScenarioId] = useState<string>('sc_canada');
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'failure'>('success');

  // Function to load simulations from localStorage
  const loadVaultSimulations = () => {
    const saved = localStorage.getItem('saved_worldcup_simulations');
    if (saved) {
      setVaultSimulations(JSON.parse(saved));
    } else {
      setVaultSimulations([]);
    }
  };

  // Sync state with localStorage and load vault initially
  useEffect(() => {
    localStorage.setItem('worldcup_linear_campaign', JSON.stringify(matchStates));
  }, [matchStates]);

  useEffect(() => {
    loadVaultSimulations();
  }, [activeTab]);

  // Find active scenario object
  const currentScenario = SCENARIOS.find((sc) => sc.id === currentScenarioId) || SCENARIOS[0];

  // Callback when a match is played with simulated results
  const handleMatchPlayed = (scoreUser: number, scoreOpponent: number, xG: number, status: '승리' | '무승부' | '패배') => {
    const updated = matchStates.map((match) => {
      if (match.id === currentScenarioId) {
        return {
          ...match,
          played: true,
          scoreUser,
          scoreOpponent,
          status,
          xGRecord: xG,
        };
      }
      return match;
    });

    setMatchStates(updated);

    // Check if all matches have been played to show tournament conclusion
    const allPlayed = updated.every((match) => match.played);
    if (allPlayed) {
      // Determine points
      let points = 0;
      updated.forEach((m) => {
        if (m.status === '승리') points += 3;
        else if (m.status === '무승부') points += 1;
      });

      // Simple qualification logic: need at least 4 points to guarantee top 2
      if (points >= 4) {
        setModalType('success');
      } else {
        setModalType('failure');
      }
      setTimeout(() => {
        setShowCompletionModal(true);
      }, 1000);
    } else {
      // Auto-advance to next unplayed scenario
      const nextUnplayed = updated.find((match) => !match.played);
      if (nextUnplayed) {
        setTimeout(() => {
          setCurrentScenarioId(nextUnplayed.id);
        }, 1200);
      }
    }
  };

  const handleResetCampaign = () => {
    setMatchStates(INITIAL_MATCH_STATES);
    setCurrentScenarioId('sc_canada');
    setShowCompletionModal(false);
  };

  // Stats for Header
  const playedCount = matchStates.filter((m) => m.played).length;
  const winsCount = matchStates.filter((m) => m.played && m.status === '승리').length;
  const drawsCount = matchStates.filter((m) => m.played && m.status === '무승부').length;
  const lossesCount = matchStates.filter((m) => m.played && m.status === '패배').length;
  const totalPoints = winsCount * 3 + drawsCount;

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 font-sans selection:bg-emerald-500 selection:text-[#0F172A] flex flex-col">
      {/* Visual background decorations (Subtle grid pattern) */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Header Navigation - Professional Polish Style */}
      <nav className="h-16 border-b border-slate-800 bg-[#1E293B] px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-md flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-500/20">W</div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
            2026 WORLD CUP <span className="text-emerald-400 font-light hidden sm:inline">STRATEGY SIMULATOR</span>
          </h1>
        </div>
        
        {/* Navigation Tabs */}
        <div className="hidden md:flex gap-6 text-xs font-bold uppercase tracking-wider h-full items-center">
          <button
            onClick={() => setActiveTab('simulation')}
            className={`h-full flex items-center px-1 border-b-2 transition-all cursor-pointer ${
              activeTab === 'simulation'
                ? 'text-emerald-400 border-emerald-400 font-extrabold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            전술 시뮬레이션
          </button>
          <button
            onClick={() => setActiveTab('players')}
            className={`h-full flex items-center px-1 border-b-2 transition-all cursor-pointer ${
              activeTab === 'players'
                ? 'text-emerald-400 border-emerald-400 font-extrabold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            선수 정밀 분석
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`h-full flex items-center px-1 border-b-2 transition-all cursor-pointer relative ${
              activeTab === 'vault'
                ? 'text-emerald-400 border-emerald-400 font-extrabold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            전술 보관함
            {vaultSimulations.length > 0 && (
              <span className="absolute -top-1.5 -right-3 px-1.5 py-0.5 text-[9px] bg-blue-500 text-white rounded-full scale-90 font-mono">
                {vaultSimulations.length}
              </span>
            )}
          </button>
        </div>

        {/* Sync Indicator & Profile */}
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-slate-800 text-slate-300 rounded text-xs border border-slate-700/60 font-mono flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
            LIVE DATA: SYNCED
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs font-bold text-white">
            KR
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6 z-10">
        
        {/* Live Performance Panel */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#1E293B] border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-400">
              <span className="block font-mono text-[10px] text-slate-500 uppercase tracking-widest">CURRENT FOCUS</span>
              <span className="text-sm font-bold text-white">대한민국 대표팀 전술 최적화</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
            <div className="text-center bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">캠페인 진척도</span>
              <span className="text-sm font-bold text-white">{playedCount} / 3 경기</span>
            </div>
            <div className="text-center bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">전적</span>
              <span className="text-sm font-bold text-white">
                {winsCount}승 {drawsCount}무 {lossesCount}패
              </span>
            </div>
            <div className="text-center bg-emerald-900/20 px-3 py-1.5 rounded-lg border border-emerald-500/20">
              <span className="text-[10px] text-emerald-400 block uppercase">누적 승점</span>
              <span className="text-sm font-bold text-emerald-400">{totalPoints} PTS</span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Tabs (Visible only on small screens) */}
        <div className="flex md:hidden bg-slate-900 border border-slate-800 p-1 rounded-xl gap-1">
          {(['simulation', 'players', 'vault'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-emerald-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'simulation' ? '시뮬레이션' : tab === 'players' ? '선수 상세' : `보관함 (${vaultSimulations.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'simulation' && (
          <div className="space-y-6 animate-fade-in">
            {/* Intro tactical brief */}
            <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl backdrop-blur-sm">
              <div className="space-y-1 max-w-3xl">
                <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                  <BookOpen className="w-4 h-4 text-emerald-400" /> 작전 지시서 (TACTICAL BRIEF)
                </h2>
                <p className="text-base text-white font-semibold">
                  매치 {playedCount + 1}: <span className="text-emerald-400">{currentScenario.title}</span>
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {currentScenario.description}
                </p>
              </div>

              {/* Active Player Card - Professional Polish Style */}
              <div className="flex items-center gap-4 p-3 bg-[#1E293B] rounded-xl border border-slate-700/50 w-full md:w-auto min-w-[240px]">
                <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex-shrink-0 flex items-center justify-center font-mono font-bold text-emerald-400">
                  #{currentScenario.playerNumber}
                </div>
                <div>
                  <p className="font-bold text-white text-sm">{currentScenario.playerName}</p>
                  <p className="text-[10px] text-slate-400 font-mono uppercase">KOREA REPUBLIC • FW</p>
                </div>
                <div className="ml-auto bg-slate-900/60 border border-slate-700 px-2 py-1 rounded text-[10px] text-slate-300">
                  {currentScenario.difficulty}
                </div>
              </div>
            </div>

            {/* Top Split Sections: Left Side (Interactive Pitch), Right Side (Group Stage Stats) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Interactive Pitch Simulator (Col-span 7) */}
              <div className="xl:col-span-7">
                <PitchSimulator
                  scenario={currentScenario}
                  onMatchPlayed={handleMatchPlayed}
                />
              </div>

              {/* Match & Campaign Dashboard (Col-span 5) */}
              <div className="xl:col-span-5">
                <TournamentDashboard
                  matchStates={matchStates}
                  currentScenarioId={currentScenarioId}
                  onSelectMatch={(id) => setCurrentScenarioId(id)}
                  onResetCampaign={handleResetCampaign}
                />
              </div>
            </div>

            {/* Bottom Math Explainer details */}
            <div>
              <MathExplainer />
            </div>
          </div>
        )}

        {activeTab === 'players' && (
          <div className="animate-fade-in">
            <PlayerAnalysis />
          </div>
        )}

        {activeTab === 'vault' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-400" /> 전술 보관함 및 히스토리 기록 (Tactical Vault)
                </h2>
                <p className="text-xs text-slate-300">
                  시뮬레이션 전술 단계에서 수집 및 저장한 일차함수 공식 수치와 경기 예측 리포트 아카이브입니다.
                </p>
              </div>

              {vaultSimulations.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm('모든 전술 기록을 보관함에서 삭제하시겠습니까?')) {
                      localStorage.removeItem('saved_worldcup_simulations');
                      loadVaultSimulations();
                    }
                  }}
                  className="px-4 py-2 bg-rose-600/10 text-rose-400 hover:bg-rose-600/20 border border-rose-500/20 text-xs rounded-xl font-bold cursor-pointer transition-colors"
                >
                  보관함 비우기
                </button>
              )}
            </div>

            {vaultSimulations.length === 0 ? (
              <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-12 text-center max-w-2xl mx-auto space-y-4">
                <div className="w-16 h-16 bg-slate-900/60 border border-slate-700 rounded-full flex items-center justify-center mx-auto text-slate-500">
                  <History className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-white font-bold text-base">아직 저장된 전술이 없습니다.</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    첫 번째 탭의 [전술 시뮬레이션]에서 일차함수 공식을 조정하여 공격 시뮬레이션을 성공적으로 끝마치고 결과 카드를 보관해 보세요!
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('simulation')}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg cursor-pointer"
                >
                  첫 전술 설계하러 가기
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vaultSimulations.map((sim: any) => (
                  <div key={sim.id} className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 space-y-4 relative overflow-hidden flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 block">{sim.date}</span>
                          <h4 className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                            대한민국 🇰🇷 vs {sim.opponentFlag || '🇨🇦'} {sim.matchName.replace('대한민국 vs ', '')}
                          </h4>
                        </div>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          sim.status === '득점 성공'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                            : sim.status === '수비 차단'
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                        }`}>
                          {sim.status}
                        </span>
                      </div>

                      <div className="bg-slate-900/60 rounded-xl p-3 space-y-2 font-mono text-[11px] border border-slate-800/80">
                        <div className="flex justify-between">
                          <span className="text-slate-500">대상 선수:</span>
                          <span className="text-slate-300">#{sim.playerNumber} {sim.playerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">방정식:</span>
                          <span className="text-amber-400 font-bold">y = {sim.mValue}x {sim.nValue >= 0 ? `+ ${sim.nValue}` : `- ${Math.abs(sim.nValue)}`}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">기대 득점(xG):</span>
                          <span className="text-emerald-400 font-extrabold">{Math.round(sim.finalxG * 100)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">시뮬레이션 난이도:</span>
                          <span className="text-slate-300 font-bold">{sim.difficulty || '보통'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-3 border-t border-slate-800 mt-2">
                      <button
                        onClick={() => {
                          const text = 
`[2026년 월드컵 수치 전술 리포트]
⚽ 대상 매치: 대한민국 🇰🇷 vs ${sim.opponentFlag || '🇨🇦'} ${sim.matchName.replace('대한민국 vs ', '')}
👤 담당 선수: ${sim.playerName} (No.${sim.playerNumber})
📐 일차함수 전술 방정식: y = ${sim.mValue}x ${sim.nValue >= 0 ? `+ ${sim.nValue}` : `- ${Math.abs(sim.nValue)}`}
🎯 득점 성공 확률 (xG): ${Math.round(sim.finalxG * 100)}%
🔥 시뮬레이션 난이도: ${sim.difficulty || '보통'}

수학적 모델링으로 완성한 완벽한 공간 설계 전술! 지금 도전해보세요!`;
                          navigator.clipboard.writeText(text);
                          setCopiedId(sim.id);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="flex-1 py-1.5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-[11px] font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Share2 className="w-3 h-3" />
                        {copiedId === sim.id ? '복사 완료!' : '텍스트 복사'}
                      </button>
                      <button
                        onClick={() => {
                          const updated = vaultSimulations.filter((item: any) => item.id !== sim.id);
                          setVaultSimulations(updated);
                          localStorage.setItem('saved_worldcup_simulations', JSON.stringify(updated));
                        }}
                        className="px-2.5 py-1.5 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 text-[11px] rounded-lg transition-colors cursor-pointer"
                        title="보관함에서 삭제"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Campaign Conclusion Modal */}
      {showCompletionModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-md">
          <div className="bg-[#1E293B] border border-slate-700 rounded-3xl max-w-lg w-full p-8 shadow-2xl relative overflow-hidden space-y-6">
            {/* Visual background glow */}
            <div className={`absolute top-0 inset-x-0 h-1.5 ${modalType === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-slate-900/60 border border-slate-700 rounded-full flex items-center justify-center">
                <Trophy className={`w-8 h-8 ${modalType === 'success' ? 'text-amber-400' : 'text-slate-500'}`} />
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {modalType === 'success' ? '조별리그 통과! 16강 진출 성공! 🇰🇷' : '조별리그 아쉬운 탈락 😭'}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">2026 FIFA World Cup Campaign Finished</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 max-w-sm mx-auto">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">최종 대표팀 전적</span>
                <span className="text-2xl font-bold text-white font-mono">
                  {winsCount}승 {drawsCount}무 {lossesCount}패 ({totalPoints} PTS)
                </span>
                <p className="text-xs text-emerald-400 font-sans mt-1">
                  {modalType === 'success' 
                    ? '훌륭한 전술적 일차함수 계산력으로 강호들을 완벽히 격파했습니다!'
                    : '일부 일차함수 전술에서 차단율이 높았습니다. 다시 정교한 식을 설계해 보세요!'
                  }
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleResetCampaign}
                className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition-all cursor-pointer text-center"
              >
                캠페인 다시 도전하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500 font-mono mt-12 bg-[#090D1A]">
        <p>© 2026 대한민국 국가대표팀 수학 전술 분석팀. All Rights Reserved.</p>
        <p className="text-[10px] text-slate-600 mt-1">
          일차함수의 기울기와 y절편, 점과 직선 사이의 거리 공식 학습 에듀테인먼트 시뮬레이션
        </p>
      </footer>
    </div>
  );
}
