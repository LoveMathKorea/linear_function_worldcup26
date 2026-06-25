import React from 'react';
import { BookOpen, HelpCircle, Compass, Target, ShieldAlert } from 'lucide-react';

export default function MathExplainer() {
  return (
    <div id="math-explainer-container" className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 shadow-2xl text-slate-100 backdrop-blur-md">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-5">
        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/30">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-sans font-bold text-white tracking-tight">전술 수학 연구소 (Tactics Lab)</h2>
          <p className="text-xs text-emerald-400 font-mono uppercase tracking-widest">Mathematical Modeling of Football Trajectories</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1. 일차함수 식 */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              <h3 className="font-sans font-semibold text-slate-200 text-sm">1. 일차함수 기본형</h3>
            </div>
            <div className="my-3 py-3 bg-slate-950/60 border border-slate-800 rounded-lg text-center font-mono">
              <span className="text-2xl font-bold text-white">y = mx + n</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              플레이어나 패스의 궤적을 2차원 평면(축구장) 상의 직선으로 나타낸 방정식입니다.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/50 text-xs font-mono text-emerald-300 space-y-1">
            <div>• <span className="text-white font-bold">x</span> : 운동장 가로 거리 (m)</div>
            <div>• <span className="text-white font-bold">y</span> : 운동장 세로 거리 (m)</div>
          </div>
        </div>

        {/* 2. m과 n의 의미 */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <h3 className="font-sans font-semibold text-slate-200 text-sm">2. 파라미터의 전술적 역할</h3>
            </div>
            <ul className="my-3 space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="bg-emerald-500/10 text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono mt-0.5">m</span>
                <div>
                  <strong className="text-white block font-sans">기울기 (Slope) = 진행 방향</strong>
                  선수의 이동 각도를 결정합니다. m이 클수록 왼쪽 위 터치라인 방향, 작을수록 오른쪽 아래로 질주합니다.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-emerald-500/10 text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono mt-0.5">n</span>
                <div>
                  <strong className="text-white block font-sans">y절편 (y-Intercept) = 시작점 보정</strong>
                  x=0일 때 y축 통과점입니다. 선수의 가로 출발 위치와 각도에 맞춰 시작 궤적의 상하 위치를 올리거나 내립니다.
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* 3. 점과 직선 사이의 거리 */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <h3 className="font-sans font-semibold text-slate-200 text-sm">3. 수비 압박과 가로채기</h3>
            </div>
            <div className="my-2 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-center font-mono">
              <span className="text-xs font-bold text-slate-400 block">점 (x₀, y₀)과 직선 mx - y + n = 0 거리</span>
              <span className="text-base font-bold text-amber-400 block mt-1">d = |m·x₀ - y₀ + n| / √(m² + 1)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              수비수의 위치 <span className="text-emerald-400">(x₀, y₀)</span>에서 공격선까지의 최단 거리 <span className="text-amber-400">d</span>를 계산합니다.
            </p>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-800/50 text-xs text-slate-300">
            거리 <span className="text-amber-400">d</span>가 수비수 차단 반경 <span className="text-emerald-400">R</span>보다 작으면 패스 차단이나 태클에 걸리게 되며, 득점 확률이 급격히 떨어집니다!
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
        <div className="flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-emerald-500" />
          <span>전략 공식: 수비수와의 거리 d를 최대로 하면서, 최종 목표 X=100m 골 지점에 안착하는 최적의 m, n을 조절해 보세요.</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 text-emerald-400 px-3 py-1.5 rounded-lg font-mono text-[11px]">
          xG(예상 득점) 80% 이상 돌파 성공 시 월드컵 승리!
        </div>
      </div>
    </div>
  );
}
