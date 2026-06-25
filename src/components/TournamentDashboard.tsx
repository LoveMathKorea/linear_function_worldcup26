import React from 'react';
import { Trophy, Calendar, Users, Award, RefreshCw, ChevronRight, CheckCircle } from 'lucide-react';
import { MatchState } from '../types';

interface GroupTeam {
  name: string;
  flag: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
}

interface TournamentDashboardProps {
  matchStates: MatchState[];
  currentScenarioId: string;
  onSelectMatch: (scenarioId: string) => void;
  onResetCampaign: () => void;
}

export default function TournamentDashboard({
  matchStates,
  currentScenarioId,
  onSelectMatch,
  onResetCampaign,
}: TournamentDashboardProps) {

  // Calculate Group Stage Standings based on matchStates and static simulated games
  // Static games for the group:
  // Canada vs Croatia: 1-1
  // Portugal vs Canada: 3-1
  // Croatia vs Portugal: 1-2
  const getGroupStandings = (): GroupTeam[] => {
    const standings: Record<string, GroupTeam> = {
      '대한민국': { name: '대한민국', flag: '🇰🇷', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 },
      '캐나다': { name: '캐나다', flag: '🇨🇦', played: 2, won: 0, drawn: 1, lost: 1, gf: 2, ga: 4, gd: -2, points: 1 },
      '크로아티아': { name: '크로아티아', flag: '🇭🇷', played: 2, won: 0, drawn: 2, lost: 0, gf: 2, ga: 2, gd: 0, points: 2 },
      '포르투갈': { name: '포르투갈', flag: '🇵🇹', played: 2, won: 1, drawn: 1, lost: 0, gf: 4, ga: 2, gd: 2, points: 4 },
    };

    // Add user played matches
    matchStates.forEach((match) => {
      if (match.played && match.scoreUser !== undefined && match.scoreOpponent !== undefined) {
        const oppName = match.opponent;
        
        // Update Korea
        standings['대한민국'].played += 1;
        standings['대한민국'].gf += match.scoreUser;
        standings['대한민국'].ga += match.scoreOpponent;
        standings['대한민국'].gd += (match.scoreUser - match.scoreOpponent);

        // Update Opponent
        if (standings[oppName]) {
          standings[oppName].played += 1;
          standings[oppName].gf += match.scoreOpponent;
          standings[oppName].ga += match.scoreUser;
          standings[oppName].gd += (match.scoreOpponent - match.scoreUser);
        }

        if (match.status === '승리') {
          standings['대한민국'].won += 1;
          standings['대한민국'].points += 3;
          if (standings[oppName]) standings[oppName].lost += 1;
        } else if (match.status === '무승부') {
          standings['대한민국'].drawn += 1;
          standings['대한민국'].points += 1;
          if (standings[oppName]) {
            standings[oppName].drawn += 1;
            standings[oppName].points += 1;
          }
        } else if (match.status === '패배') {
          standings['대한민국'].lost += 1;
          if (standings[oppName]) {
            standings[oppName].won += 1;
            standings[oppName].points += 3;
          }
        }
      }
    });

    // Sort by points desc, gd desc, gf desc, alphabetically
    return Object.values(standings).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return a.name.localeCompare(b.name);
    });
  };

  const standings = getGroupStandings();
  const koreaRank = standings.findIndex((team) => team.name === '대한민국') + 1;

  return (
    <div id="tournament-dashboard-container" className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 shadow-2xl text-slate-100 backdrop-blur-md flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-lg text-white border border-amber-400/30 shadow-lg shadow-amber-500/10">
            <Trophy className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-sans font-bold text-white tracking-tight">2026 월드컵 본선 F조 상황판</h2>
            <p className="text-xs text-emerald-400 font-mono uppercase tracking-wider">FIFA World Cup 2026 Group F Campaign</p>
          </div>
        </div>
        <button
          onClick={onResetCampaign}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 transition-all font-sans cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          캠페인 초기화
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Group Table */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-400" /> F조 실시간 순위표
            </span>
            <span className="bg-slate-900/60 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded border border-slate-800">
              상위 2개 팀 토너먼트 진출
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse font-sans text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-300 border-b border-slate-800 font-mono text-[11px]">
                  <th className="py-2.5 px-4 text-center w-12">순위</th>
                  <th className="py-2.5 px-2">국가</th>
                  <th className="py-2.5 px-2 text-center w-10">경기</th>
                  <th className="py-2.5 px-2 text-center w-8">승</th>
                  <th className="py-2.5 px-2 text-center w-8">무</th>
                  <th className="py-2.5 px-2 text-center w-8">패</th>
                  <th className="py-2.5 px-2 text-center w-12">득/실</th>
                  <th className="py-2.5 px-2 text-center w-10 font-bold text-white">승점</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {standings.map((team, idx) => {
                  const isKorea = team.name === '대한민국';
                  const isQualifyingZone = idx < 2;
                  return (
                    <tr
                      key={team.name}
                      className={`transition-colors ${
                        isKorea
                          ? 'bg-emerald-500/10 text-white font-semibold'
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <td className="py-3 px-4 text-center font-mono font-bold">
                        <span className={`inline-flex items-center justify-center w-5 h-5 rounded ${
                          isQualifyingZone 
                            ? idx === 0 ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-400/20 text-slate-200'
                            : 'text-slate-500'
                        }`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-3 px-2 flex items-center gap-2 font-medium">
                        <span className="text-lg leading-none">{team.flag}</span>
                        <span>{team.name}</span>
                        {isKorea && (
                          <span className="text-[9px] bg-red-600/20 text-red-400 px-1 rounded border border-red-500/30">
                            PLAYER
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-center font-mono">{team.played}</td>
                      <td className="py-3 px-2 text-center font-mono">{team.won}</td>
                      <td className="py-3 px-2 text-center font-mono">{team.drawn}</td>
                      <td className="py-3 px-2 text-center font-mono">{team.lost}</td>
                      <td className="py-3 px-2 text-center font-mono text-slate-400">
                        {team.gf}:{team.ga} ({team.gd >= 0 ? `+${team.gd}` : team.gd})
                      </td>
                      <td className={`py-3 px-2 text-center font-mono font-bold ${
                        isKorea ? 'text-emerald-400 text-sm' : 'text-slate-100'
                      }`}>
                        {team.points}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Korea qualification prediction status banner */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <Award className="w-5 h-5 text-yellow-500 flex-shrink-0" />
            <div className="text-xs">
              {koreaRank <= 2 ? (
                <p className="text-emerald-300 font-semibold">
                  🎉 대한민국 현재 <span className="font-mono text-sm underline underline-offset-2">{koreaRank}위</span>! 16강 진출 안정권입니다. 전술 시뮬레이션을 완료해 1위를 지켜내세요!
                </p>
              ) : (
                <p className="text-amber-400 font-semibold">
                  ⚠️ 대한민국 현재 <span className="font-mono text-sm underline underline-offset-2">{koreaRank}위</span>로 탈락 위기입니다! 다음 매치에서 수학적 최적 경로를 찾아 승리를 따내세요!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Play Matches */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" /> 국가대표팀 경기 일정 (3경기)
          </div>

          <div className="flex flex-col gap-3">
            {matchStates.map((match) => {
              const isSelected = match.id === currentScenarioId;
              return (
                <div
                  key={match.id}
                  onClick={() => onSelectMatch(match.id)}
                  className={`border rounded-xl p-3.5 flex flex-col gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900/50 border-emerald-500/60 shadow-lg shadow-emerald-500/5'
                      : 'bg-slate-900/20 border-slate-800 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-slate-400 flex items-center gap-1">
                      난이도: 
                      <span className={`font-semibold ${
                        match.difficulty === '쉬움' ? 'text-emerald-400' :
                        match.difficulty === '보통' ? 'text-amber-400' : 'text-rose-400'
                      }`}>
                        {match.difficulty}
                      </span>
                    </span>

                    {match.played ? (
                      <span className="flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                        <CheckCircle className="w-3 h-3" /> 완료됨
                      </span>
                    ) : (
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 font-mono">
                        경기대기
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl leading-none">🇰🇷</span>
                      <span className="font-sans font-semibold text-white">대한민국</span>
                    </div>
                    <div className="font-mono text-sm px-2.5 py-0.5 bg-slate-950/60 rounded border border-slate-800 font-bold text-center min-w-[50px]">
                      {match.played ? `${match.scoreUser} : ${match.scoreOpponent}` : 'VS'}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-semibold text-slate-300">{match.opponent}</span>
                      <span className="text-xl leading-none">{match.opponentFlag}</span>
                    </div>
                  </div>

                  {match.played && match.xGRecord !== undefined && (
                    <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono border-t border-slate-800/50 pt-2 mt-1">
                      <span>결과: <span className={`font-semibold ${
                        match.status === '승리' ? 'text-emerald-400' :
                        match.status === '무승부' ? 'text-amber-400' : 'text-rose-400'
                      }`}>{match.status}</span></span>
                      <span>최고 득점 확률(xG): <span className="text-white font-bold">{Math.round(match.xGRecord * 100)}%</span></span>
                    </div>
                  )}

                  {!match.played && isSelected && (
                    <div className="text-[11px] text-emerald-400 animate-pulse font-sans flex items-center justify-end gap-1 mt-1">
                      지금 전술판에서 전술 조정 중... <ChevronRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
