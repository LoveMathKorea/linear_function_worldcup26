import React, { useRef, useState, useEffect } from 'react';
import { Play, RotateCcw, Target, Info, Shield, HelpCircle, Check, Sparkles, Share2, Copy, Save, ExternalLink, X } from 'lucide-react';
import { Scenario, MatchState } from '../types';

interface PitchSimulatorProps {
  scenario: Scenario;
  onMatchPlayed: (scoreUser: number, scoreOpponent: number, xG: number, status: '승리' | '무승부' | '패배') => void;
}

export default function PitchSimulator({ scenario, onMatchPlayed }: PitchSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Difficulty level setting (쉬움, 보통, 어려움)
  const [difficultyLevel, setDifficultyLevel] = useState<'쉬움' | '보통' | '어려움'>('보통');

  // Linear function coefficients
  const [m, setM] = useState<number>(scenario.optimalParams.m + 0.3); // Offset slightly to force user interaction
  const [n, setN] = useState<number>(scenario.optimalParams.n - 15);

  // Simulation states
  const [isSimulating, setIsSimulating] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100%
  const [simulationResult, setSimulationResult] = useState<{
    status: 'none' | 'goal' | 'blocked' | 'missed';
    blockedBy?: string;
    finalxG: number;
  }>({ status: 'none', finalxG: 0 });

  // Grid / Cartesian system display toggle
  const [showGrid, setShowGrid] = useState(true);

  // Sharing and Saving results state
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [savedSimulations, setSavedSimulations] = useState<any[]>(() => {
    const saved = localStorage.getItem('saved_worldcup_simulations');
    return saved ? JSON.parse(saved) : [];
  });

  const saveSimulationToHistory = () => {
    const newSim = {
      id: Date.now().toString(),
      matchName: `대한민국 vs ${scenario.opponent}`,
      opponentFlag: scenario.opponentFlag,
      playerName: scenario.playerName,
      playerNumber: scenario.playerNumber,
      mValue: m,
      nValue: n,
      finalxG: metrics.xG,
      difficulty: difficultyLevel,
      date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      status: metrics.status === 'goal' ? '득점 성공' : metrics.status === 'blocked' ? '수비 차단' : '골대 빗나감'
    };
    const updated = [newSim, ...savedSimulations].slice(0, 15); // limit to last 15
    setSavedSimulations(updated);
    localStorage.setItem('saved_worldcup_simulations', JSON.stringify(updated));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Reset parameters when scenario changes
  useEffect(() => {
    setM(scenario.optimalParams.m + 0.15); // Offset to let them solve
    setN(scenario.optimalParams.n - 8);
    setSimulationResult({ status: 'none', finalxG: 0 });
    setIsSimulating(false);
    setProgress(0);
  }, [scenario]);

  // Pitch constants (meters)
  const pitchWidth = 100; // X axis limit
  const pitchHeight = 80;  // Y axis limit

  // Calculate coordinates and math details based on m and n
  const getPlayerYAtX = (x: number) => {
    return m * x + n;
  };

  // Distance from point to line segment
  const getDistanceToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (dx === 0 && dy === 0) {
      return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
    }
    let t = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t)); // clamp to segment
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2);
  };

  // Calculate live results
  const calculateMetrics = () => {
    const startX = scenario.playerStart.x;
    const startY = scenario.playerStart.y;
    const endX = scenario.goalZone.x;
    const endY = getPlayerYAtX(endX);

    // Difficulty level effects:
    // '쉬움' reduces defender radius to 75%
    // '어려움' increases defender radius to 125%
    const defRadiusMultiplier = difficultyLevel === '쉬움' ? 0.75 : difficultyLevel === '어려움' ? 1.25 : 1.0;

    // 1. Defender Penalities
    let maxPenalty = 0;
    let blockedByDefender = '';

    const defenderDetails = scenario.defenders.map(def => {
      const effectiveRadius = def.radius * defRadiusMultiplier;
      const dist = getDistanceToSegment(def.x, def.y, startX, startY, endX, endY);
      // penalty formula: 1 inside radius, decaying to 0 outside
      let penalty = 0;
      if (dist < effectiveRadius) {
        penalty = 1 - (dist / effectiveRadius);
      }
      if (penalty > maxPenalty) {
        maxPenalty = penalty;
        blockedByDefender = def.name;
      }
      return { ...def, effectiveRadius, distance: dist, penalty };
    });

    // 2. Goal Accuracy
    let goalAccuracy = 0;
    const targetYMin = scenario.goalZone.yMin;
    const targetYMax = scenario.goalZone.yMax;
    const targetCenter = (targetYMin + targetYMax) / 2;
    const targetRange = targetYMax - targetYMin;

    if (endY >= targetYMin && endY <= targetYMax) {
      // inside goal zone. perfect center gives 1.0, edge gives 0.6
      const distanceFromCenter = Math.abs(endY - targetCenter);
      goalAccuracy = 1.0 - (distanceFromCenter / (targetRange / 2)) * 0.4;
    } else {
      // outside goal zone
      const distanceToZone = endY < targetYMin ? targetYMin - endY : endY - targetYMax;
      goalAccuracy = Math.max(0, 1.0 - (distanceToZone / 20)); // fades to 0 as it gets 20m off
    }

    // 3. Expected Goals (xG)
    // base xG is the accuracy, penalized heavily by defender coverages
    let base_xG = goalAccuracy * (1.0 - maxPenalty);
    
    // Difficulty level affects xG directly:
    // '쉬움': +15% boost (capped at 1.0)
    // '어려움': -20% penalty (capped at min 0.0)
    let xG = base_xG;
    if (difficultyLevel === '쉬움') {
      xG = base_xG * 1.15;
    } else if (difficultyLevel === '어려움') {
      xG = base_xG * 0.8;
    }
    xG = Math.max(0, Math.min(1.0, xG));

    // Determine final status
    let status: 'none' | 'goal' | 'blocked' | 'missed' = 'none';
    if (maxPenalty > 0.75) {
      status = 'blocked';
    } else if (endY >= targetYMin && endY <= targetYMax) {
      status = xG > 0.5 ? 'goal' : 'missed';
    } else {
      status = 'missed';
    }

    return {
      endY,
      defenderDetails,
      maxPenalty,
      blockedByDefender,
      goalAccuracy,
      xG,
      status
    };
  };

  const metrics = calculateMetrics();

  // Helper to snap to perfect line connecting Start to Clicked location
  const handlePitchClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isSimulating) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * pitchWidth;
    const clickY = pitchHeight - ((e.clientY - rect.top) / rect.height) * pitchHeight; // invert canvas Y

    // Calculate line passing through start and click location
    const startX = scenario.playerStart.x;
    const startY = scenario.playerStart.y;

    if (Math.abs(clickX - startX) < 1) return; // avoid division by zero

    const calculatedM = (clickY - startY) / (clickX - startX);
    const calculatedN = startY - calculatedM * startX;

    // Constrain values within logical boundaries
    setM(parseFloat(calculatedM.toFixed(3)));
    setN(parseFloat(calculatedN.toFixed(1)));
    setSimulationResult({ status: 'none', finalxG: 0 });
  };

  // Run Canvas Simulation
  const startSimulation = () => {
    setIsSimulating(true);
    setProgress(0);
    setSimulationResult({ status: 'none', finalxG: 0 });
  };

  useEffect(() => {
    if (!isSimulating) return;

    let animFrame: number;
    const startTime = Date.now();
    const duration = 2000; // 2 seconds

    const update = () => {
      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min(1, elapsed / duration);
      setProgress(currentProgress);

      if (currentProgress < 1) {
        animFrame = requestAnimationFrame(update);
      } else {
        setIsSimulating(false);
        // Set final results
        const finalMetrics = calculateMetrics();
        setSimulationResult({
          status: finalMetrics.status,
          blockedBy: finalMetrics.blockedByDefender,
          finalxG: finalMetrics.xG
        });
      }
    };

    animFrame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animFrame);
  }, [isSimulating]);

  // Draw Pitch on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high-res scaling if needed, or simple direct drawing
    const w = canvas.width;
    const h = canvas.height;

    // Helper functions to scale coordinates
    const scaleX = (x: number) => (x / pitchWidth) * w;
    const scaleY = (y: number) => h - (y / pitchHeight) * h; // standard Cartesian Y-up

    // Clear and draw field background (emerald pitch colors)
    ctx.fillStyle = '#0f2416'; // deep dark emerald
    ctx.fillRect(0, 0, w, h);

    // Draw dark/light grass stripes
    const numStripes = 15;
    const stripeWidth = w / numStripes;
    for (let i = 0; i < numStripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(27, 67, 42, 0.2)' : 'rgba(27, 67, 42, 0.15)';
      ctx.fillRect(i * stripeWidth, 0, stripeWidth, h);
    }

    // Draw Pitch Markings (White lines)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;

    // Outer boundary
    ctx.strokeRect(scaleX(0), scaleY(pitchHeight), scaleX(pitchWidth), scaleY(0) - scaleY(pitchHeight));

    // Midfield line
    ctx.beginPath();
    ctx.moveTo(scaleX(50), scaleY(0));
    ctx.lineTo(scaleX(50), scaleY(pitchHeight));
    ctx.stroke();

    // Center circle
    ctx.beginPath();
    ctx.arc(scaleX(50), scaleY(40), scaleX(9.15), 0, Math.PI * 2);
    ctx.stroke();

    // Center spot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(scaleX(50), scaleY(40), 3, 0, Math.PI * 2);
    ctx.fill();

    // Penalty Areas
    // Left Box
    ctx.strokeRect(scaleX(0), scaleY(60), scaleX(16.5), scaleY(20) - scaleY(60));
    ctx.strokeRect(scaleX(0), scaleY(50), scaleX(5.5), scaleY(30) - scaleY(50));
    // Left Penalty Spot
    ctx.beginPath();
    ctx.arc(scaleX(11), scaleY(40), 2, 0, Math.PI * 2);
    ctx.fill();

    // Right Box
    ctx.strokeRect(scaleX(83.5), scaleY(60), scaleX(16.5), scaleY(20) - scaleY(60));
    ctx.strokeRect(scaleX(94.5), scaleY(50), scaleX(5.5), scaleY(30) - scaleY(50));
    // Right Penalty Spot
    ctx.beginPath();
    ctx.arc(scaleX(89), scaleY(40), 2, 0, Math.PI * 2);
    ctx.fill();

    // Goal posts
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(scaleX(100), scaleY(scenario.goalZone.yMin));
    ctx.lineTo(scaleX(100), scaleY(scenario.goalZone.yMax));
    ctx.stroke();

    // Draw Grid if toggled
    if (showGrid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.font = '9px monospace';

      // X grid
      for (let x = 10; x < pitchWidth; x += 10) {
        ctx.beginPath();
        ctx.moveTo(scaleX(x), 0);
        ctx.lineTo(scaleX(x), h);
        ctx.stroke();
        ctx.fillText(`${x}m`, scaleX(x) - 10, h - 5);
      }
      // Y grid
      for (let y = 10; y < pitchHeight; y += 10) {
        ctx.beginPath();
        ctx.moveTo(0, scaleY(y));
        ctx.lineTo(w, scaleY(y));
        ctx.stroke();
        ctx.fillText(`${y}m`, 5, scaleY(y) + 3);
      }
    }

    // Target Zone Highlight (Goal Zone or Pass Receiver Spot)
    ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.5;
    ctx.fillRect(
      scaleX(scenario.goalZone.x - 1.5),
      scaleY(scenario.goalZone.yMax),
      scaleX(3),
      scaleY(scenario.goalZone.yMin) - scaleY(scenario.goalZone.yMax)
    );
    ctx.strokeRect(
      scaleX(scenario.goalZone.x - 1.5),
      scaleY(scenario.goalZone.yMax),
      scaleX(3),
      scaleY(scenario.goalZone.yMin) - scaleY(scenario.goalZone.yMax)
    );

    // Label Target Zone
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText(
      scenario.type === '패스' ? '리시브 존' : '득점 골대 구역',
      scaleX(scenario.goalZone.x - 12),
      scaleY(scenario.goalZone.yMax + 4)
    );

    // Draw linear function path line
    const startX = scenario.playerStart.x;
    const startY = scenario.playerStart.y;
    const endX = scenario.goalZone.x;
    const currentEndX = startX + (endX - startX) * progress;
    const currentEndY = getPlayerYAtX(currentEndX);

    // Draw visual Trajectory Prediction Error Margin based on selected difficulty level
    // '쉬움' (easy): 2m error margin, '보통' (normal): 4.5m error margin, '어려움' (hard): 8m error margin
    const errorMargin = difficultyLevel === '쉬움' ? 2 : difficultyLevel === '어려움' ? 8 : 4.5;
    
    // Draw shaded error margin polygon
    ctx.fillStyle = 'rgba(245, 158, 11, 0.04)'; // very subtle amber highlight
    ctx.beginPath();
    ctx.moveTo(scaleX(startX), scaleY(startY + errorMargin));
    ctx.lineTo(scaleX(endX), scaleY(getPlayerYAtX(endX) + errorMargin));
    ctx.lineTo(scaleX(endX), scaleY(getPlayerYAtX(endX) - errorMargin));
    ctx.lineTo(scaleX(startX), scaleY(startY - errorMargin));
    ctx.closePath();
    ctx.fill();

    // Draw thin boundary dashed lines for the error margin
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(scaleX(startX), scaleY(startY + errorMargin));
    ctx.lineTo(scaleX(endX), scaleY(getPlayerYAtX(endX) + errorMargin));
    ctx.moveTo(scaleX(startX), scaleY(startY - errorMargin));
    ctx.lineTo(scaleX(endX), scaleY(getPlayerYAtX(endX) - errorMargin));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#f59e0b'; // amber color for tactical run
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(scaleX(startX), scaleY(startY));
    ctx.lineTo(scaleX(endX), scaleY(getPlayerYAtX(endX)));
    ctx.stroke();
    ctx.setLineDash([]); // Reset line dash

    // Draw animated simulated run progress
    if (progress > 0) {
      ctx.strokeStyle = '#3b82f6'; // bright blue path
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(scaleX(startX), scaleY(startY));
      ctx.lineTo(scaleX(currentEndX), scaleY(currentEndY));
      ctx.stroke();
    }

    // Draw defenders with defense coverage radii
    scenario.defenders.forEach(def => {
      // Scale defender radius based on difficulty level
      const defRadiusMultiplier = difficultyLevel === '쉬움' ? 0.75 : difficultyLevel === '어려움' ? 1.25 : 1.0;
      const effectiveRadius = def.radius * defRadiusMultiplier;

      // Draw coverage radius
      const radialGradient = ctx.createRadialGradient(
        scaleX(def.x), scaleY(def.y), 1,
        scaleX(def.x), scaleY(def.y), scaleX(effectiveRadius)
      );
      radialGradient.addColorStop(0, 'rgba(239, 68, 68, 0.22)');
      radialGradient.addColorStop(1, 'rgba(239, 68, 68, 0.01)');

      ctx.fillStyle = radialGradient;
      ctx.beginPath();
      ctx.arc(scaleX(def.x), scaleY(def.y), scaleX(effectiveRadius), 0, Math.PI * 2);
      ctx.fill();

      // Border of coverage
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(scaleX(def.x), scaleY(def.y), scaleX(effectiveRadius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Defender circle
      ctx.fillStyle = '#ef4444'; // red defender
      ctx.beginPath();
      ctx.arc(scaleX(def.x), scaleY(def.y), 7, 0, Math.PI * 2);
      ctx.fill();

      // Defender details
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.number.toString(), scaleX(def.x), scaleY(def.y) + 3);

      // Name label
      ctx.fillStyle = '#fca5a5';
      ctx.font = '10px sans-serif';
      ctx.fillText(def.name, scaleX(def.x), scaleY(def.y) - 10);
    });

    // Draw Starting Player (Son, Lee, Hwang etc.)
    ctx.fillStyle = '#3b82f6'; // Korea home blue/red
    ctx.beginPath();
    ctx.arc(scaleX(startX), scaleY(startY), 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(scenario.playerNumber.toString(), scaleX(startX), scaleY(startY) + 3);

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`${scenario.playerName}`, scaleX(startX), scaleY(startY) - 12);

    // Draw moving ball during simulation
    if (progress > 0) {
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(scaleX(currentEndX), scaleY(currentEndY), 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.shadowBlur = 0; // reset shadow
    }

  }, [m, n, progress, showGrid, scenario, difficultyLevel]);

  // Handle final submission to complete the match
  const submitMatchResult = () => {
    // Generate scores based on final xG
    const finalxG = metrics.xG;
    let scoreUser = 0;
    let scoreOpponent = 0;
    let status: '승리' | '무승부' | '패배' = '무승부';

    if (finalxG >= 0.82) {
      scoreUser = Math.floor(Math.random() * 2) + 2; // 2 or 3
      scoreOpponent = Math.floor(Math.random() * 2); // 0 or 1
      status = '승리';
    } else if (finalxG >= 0.60) {
      // thin win or high score draw
      const r = Math.random();
      if (r > 0.3) {
        scoreUser = 1;
        scoreOpponent = 0;
        status = '승리';
      } else {
        scoreUser = 1;
        scoreOpponent = 1;
        status = '무승부';
      }
    } else if (finalxG >= 0.35) {
      scoreUser = 1;
      scoreOpponent = Math.floor(Math.random() * 2) + 1; // 1 or 2
      status = scoreUser === scoreOpponent ? '무승부' : '패배';
    } else {
      scoreUser = 0;
      scoreOpponent = Math.floor(Math.random() * 2) + 1; // 1 or 2
      status = '패배';
    }

    onMatchPlayed(scoreUser, scoreOpponent, finalxG, status);
  };

  return (
    <div id="pitch-simulator-card" className="bg-[#1E293B] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
      {/* Simulation Banner */}
      <div className="bg-slate-900/60 border-b border-slate-800 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <span className="text-[10px] bg-red-600/20 text-red-400 font-mono px-2 py-0.5 rounded border border-red-500/20 uppercase">
            전술 설계 화면 (Tactical Pitch)
          </span>
          <h2 className="text-lg font-sans font-bold text-white mt-1">
            {scenario.playerName} 선수의 {scenario.type} 경로 설계
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Difficulty level adjustment */}
          <div className="flex items-center gap-2 bg-slate-950/50 px-2 py-1 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold">시뮬레이션 난이도:</span>
            <div className="flex gap-1">
              {(['쉬움', '보통', '어려움'] as const).map(diff => (
                <button
                  key={diff}
                  onClick={() => setDifficultyLevel(diff)}
                  className={`px-2 py-0.5 text-[11px] rounded font-semibold transition-all cursor-pointer ${
                    difficultyLevel === diff
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`px-3 py-1 text-xs rounded-lg border font-mono transition-all cursor-pointer ${
              showGrid
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-transparent text-slate-400 border-slate-700'
            }`}
          >
            모눈격자: {showGrid ? '켜짐' : '꺼짐'}
          </button>
        </div>
      </div>

      {/* Main Pitch and Controls Canvas Area */}
      <div className="relative border-b border-slate-800 bg-[#0F172A]">
        <canvas
          ref={canvasRef}
          width={800}
          height={480}
          onClick={handlePitchClick}
          className="w-full h-auto aspect-[5/3] block cursor-crosshair"
          title="필드를 클릭하여 이동 목표 지점을 빠르게 지정할 수 있습니다!"
        />

        {/* Floating Interactive Equation Overlay */}
        <div className="absolute top-4 left-4 bg-slate-950/85 border border-slate-850 px-3.5 py-2 rounded-xl text-xs font-mono backdrop-blur-md">
          <span className="text-slate-400 block text-[10px] uppercase">실시간 일차함수 식</span>
          <span className="text-white text-base font-bold">
            y = <span className="text-amber-400">{m}</span>x {n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`}
          </span>
          <span className="text-[9px] text-emerald-400 block mt-1 font-sans">※ 운동장 클릭 시 자동 수치 적용 가능</span>
        </div>

        {/* Floating live metrics gauge */}
        <div className="absolute top-4 right-4 bg-slate-950/85 border border-slate-850 p-3 rounded-xl text-xs backdrop-blur-md space-y-2 w-48">
          <div>
            <div className="flex justify-between text-[10px] text-slate-400 uppercase">
              <span>예상 득점 확률 (xG)</span>
              <span className={`font-mono font-bold ${metrics.xG > 0.8 ? 'text-emerald-400' : metrics.xG > 0.5 ? 'text-amber-400' : 'text-red-400'}`}>
                {Math.round(metrics.xG * 100)}%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1 border border-slate-700/50">
              <div
                className={`h-full transition-all duration-300 ${
                  metrics.xG > 0.8 ? 'bg-emerald-400' : metrics.xG > 0.5 ? 'bg-amber-400' : 'bg-red-500'
                }`}
                style={{ width: `${metrics.xG * 100}%` }}
              />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-1.5 space-y-1 font-mono text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">최종 높이(y):</span>
              <span className="text-white font-bold">{metrics.endY.toFixed(1)}m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">수비 압박 페널티:</span>
              <span className={`font-bold ${metrics.maxPenalty > 0.5 ? 'text-red-400' : 'text-emerald-400'}`}>
                {Math.round(metrics.maxPenalty * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Simulation Feedback overlay */}
        {simulationResult.status !== 'none' && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col justify-center items-center p-6 text-center animate-fade-in backdrop-blur-sm">
            {simulationResult.status === 'goal' && (
              <div className="space-y-4">
                <div className="w-20 h-20 bg-emerald-500/20 border border-emerald-400/50 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <Sparkles className="w-10 h-10 text-emerald-400 animate-bounce" />
                </div>
                <div>
                  <h3 className="text-3xl font-sans font-extrabold text-white tracking-tight">
                    {scenario.type === '패스' ? '어시스트 성공! 🎯' : 'GOAL!!! ⚽'}
                  </h3>
                  <p className="text-slate-300 text-sm mt-1 max-w-md mx-auto">
                    수학적으로 완벽한 {scenario.type} 궤적입니다! 골대 정확도 {Math.round(metrics.goalAccuracy * 100)}%에 수비수 가로채기를 완벽히 무마했습니다.
                  </p>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 inline-block">
                  <span className="text-xs font-mono text-slate-400 uppercase block">예상 득점 확률</span>
                  <span className="text-2xl font-bold text-emerald-400">{Math.round(simulationResult.finalxG * 100)}%</span>
                </div>
                <div className="flex flex-wrap gap-3 justify-center">
                  <button
                    onClick={() => setSimulationResult({ status: 'none', finalxG: 0 })}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs rounded-xl font-sans cursor-pointer"
                  >
                    전술 수정하기
                  </button>
                  <button
                    onClick={() => {
                      saveSimulationToHistory();
                      setShowShareModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl font-sans flex items-center gap-1.5 shadow-lg shadow-blue-500/20 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> 결과 저장 & 공유
                  </button>
                  <button
                    onClick={submitMatchResult}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl font-sans flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> 공식 경기 치르기
                  </button>
                </div>
              </div>
            )}

            {simulationResult.status === 'blocked' && (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center mx-auto">
                  <Shield className="w-8 h-8 text-red-500 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-2xl font-sans font-bold text-white tracking-tight">차단됨! 🛡️</h3>
                  <p className="text-slate-300 text-sm mt-1 max-w-sm mx-auto">
                    {simulationResult.blockedBy} 수비수의 철통같은 태클 반경에 진로가 가로막혔습니다.
                  </p>
                </div>
                <div className="bg-red-950/40 border border-red-500/20 rounded-xl p-3 inline-block">
                  <span className="text-xs font-mono text-slate-400 uppercase block">압박 페널티</span>
                  <span className="text-lg font-bold text-red-400">{Math.round(metrics.maxPenalty * 100)}%</span>
                </div>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setSimulationResult({ status: 'none', finalxG: 0 })}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs rounded-xl font-sans cursor-pointer"
                  >
                    일차함수 전술 재조정
                  </button>
                  <button
                    onClick={() => {
                      saveSimulationToHistory();
                      setShowShareModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs font-semibold rounded-xl font-sans flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> 시도 저장 & 공유
                  </button>
                </div>
              </div>
            )}

            {simulationResult.status === 'missed' && (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-amber-500/20 border border-amber-500/30 rounded-full flex items-center justify-center mx-auto">
                  <Target className="w-8 h-8 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-sans font-bold text-white tracking-tight">유효 슈팅 실패 🥅</h3>
                  <p className="text-slate-300 text-sm mt-1 max-w-sm mx-auto">
                    수비는 훌륭히 피했으나, 공격 라인의 최종 위치(y = {metrics.endY.toFixed(1)}m)가 유효 타겟 구역을 벗어났습니다.
                  </p>
                </div>
                <div className="bg-amber-950/40 border border-amber-500/20 rounded-xl p-3 inline-block">
                  <span className="text-xs font-mono text-slate-400 uppercase block">최종 도달 세로 좌표 (Y)</span>
                  <span className="text-lg font-bold text-amber-400">{metrics.endY.toFixed(1)}m</span>
                </div>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setSimulationResult({ status: 'none', finalxG: 0 })}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs rounded-xl font-sans cursor-pointer"
                  >
                    기울기/y절편 보정하기
                  </button>
                  <button
                    onClick={() => {
                      saveSimulationToHistory();
                      setShowShareModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs font-semibold rounded-xl font-sans flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> 시도 저장 & 공유
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Control Sliders and Equation tuning UI */}
      <div className="p-6 bg-slate-900/40 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sliders for m and n */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>수치로 일차함수 정밀 제어 (Formula Tuning)</span>
            </h3>

            {/* m slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300 flex items-center gap-1">
                  <span className="bg-slate-950/60 text-emerald-400 px-1 rounded font-bold">m</span>
                  기울기 (경로 방향/각도)
                </span>
                <span className="text-emerald-400 font-bold text-sm bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                  {m > 0 ? `+${m.toFixed(3)}` : m.toFixed(3)}
                </span>
              </div>
              <input
                type="range"
                min="-2.0"
                max="2.0"
                step="0.005"
                value={m}
                disabled={isSimulating}
                onChange={(e) => {
                  setM(parseFloat(e.target.value));
                  setSimulationResult({ status: 'none', finalxG: 0 });
                }}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400 disabled:opacity-50"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>-2.0 (아래 방향)</span>
                <span>0.0 (수평)</span>
                <span>+2.0 (위 방향)</span>
              </div>
            </div>

            {/* n slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300 flex items-center gap-1">
                  <span className="bg-slate-950/60 text-emerald-400 px-1 rounded font-bold">n</span>
                  y절편 (출발지 높이/상하 치우침)
                </span>
                <span className="text-emerald-400 font-bold text-sm bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                  {n >= 0 ? `+${n.toFixed(1)}` : n.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="180"
                step="0.5"
                value={n}
                disabled={isSimulating}
                onChange={(e) => {
                  setN(parseFloat(e.target.value));
                  setSimulationResult({ status: 'none', finalxG: 0 });
                }}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400 disabled:opacity-50"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>-100</span>
                <span>40.0 (중앙선)</span>
                <span>180</span>
              </div>
            </div>
          </div>

          {/* Scenario Helper Card & Hints */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-sans font-bold text-slate-200">
                <Info className="w-4 h-4 text-emerald-400" />
                <span>작전 지시서 및 힌트</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {scenario.hint}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 bg-slate-950/60 p-2 rounded border border-slate-800/60 mt-3">
              <HelpCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>전술 팁: 수비수의 붉은 압박 원에 전술선이 닿지 않게 설계하세요!</span>
            </div>
          </div>
        </div>

        {/* Tactical Run triggers */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-3 border-t border-slate-800">
          <div className="text-xs text-slate-400 text-center sm:text-left font-sans">
            💡 필드 위의 다른 영역을 직접 클릭하면, 해당 목표 지점으로 가는 일차함수가 <span className="text-emerald-400 font-semibold underline underline-offset-2">자동 계산</span>됩니다!
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                setM(scenario.optimalParams.m + 0.1);
                setN(scenario.optimalParams.n - 5);
                setSimulationResult({ status: 'none', finalxG: 0 });
              }}
              disabled={isSimulating}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-xl text-xs text-slate-300 font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 포메이션 재설정
            </button>
            <button
              onClick={startSimulation}
              disabled={isSimulating}
              className="flex-[2] sm:flex-initial px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-slate-950 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-[#0F172A] text-[#0F172A]" />
              시뮬레이션 실행하기
            </button>
          </div>
        </div>
      </div>

      {/* Share and Save Result Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative animate-fade-in flex flex-col my-8">
            {/* Modal Header */}
            <div className="bg-slate-900/60 px-5 py-4 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2 text-white">
                <Share2 className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-sm uppercase tracking-wide">2026 월드컵 전술 전송 및 공유</h3>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
              
              {/* SAVED TO HISTORY ALERT */}
              {saveSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-400 flex items-center gap-2 animate-pulse">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>경기 시뮬레이션 결과가 브라우저 기록 전술 보관함에 안전하게 저장되었습니다!</span>
                </div>
              )}

              {/* 1. VISUAL GRAPH CARD (For Image Mockup) */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">🎨 이미지 공유 카드 (마우스 우클릭 캡쳐 가능)</span>
                
                <div id="tactical-share-card" className="bg-gradient-to-br from-slate-900 to-[#0e1f13] border-2 border-emerald-500/30 rounded-xl p-5 shadow-lg relative overflow-hidden text-slate-200">
                  {/* Watermark/Grid overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
                  
                  {/* Card Header */}
                  <div className="flex justify-between items-start border-b border-emerald-500/20 pb-3 relative z-10">
                    <div>
                      <span className="text-[8px] bg-emerald-500/10 text-emerald-300 font-mono border border-emerald-500/20 px-1.5 py-0.5 rounded">
                        2026 WORLD CUP TACTICAL REPORT
                      </span>
                      <h4 className="text-base font-black text-white mt-1">대한민국 🇰🇷 vs {scenario.opponentFlag} {scenario.opponent}</h4>
                    </div>
                    <div className="text-right text-xs font-mono">
                      <span className="text-slate-400 block text-[9px]">난이도 설정</span>
                      <span className="text-emerald-400 font-bold">{difficultyLevel}</span>
                    </div>
                  </div>

                  {/* Card Main Stats */}
                  <div className="grid grid-cols-2 gap-4 py-4 relative z-10">
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-400 block uppercase">전술 설계사</span>
                      <span className="text-sm font-bold text-white flex items-center gap-1">
                        #{scenario.playerNumber} {scenario.playerName}
                      </span>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-[9px] text-slate-400 block uppercase">득점 성공 확률(xG)</span>
                      <span className="text-base font-extrabold text-emerald-400">
                        {Math.round(metrics.xG * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Linear Equation Visual Section */}
                  <div className="bg-black/40 border border-slate-800 rounded-lg p-3 space-y-2 relative z-10">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-mono text-slate-400 uppercase">일차함수 전술 방정식</span>
                      <span className="text-xs font-mono font-bold text-amber-400">
                        y = {m}x {n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`}
                      </span>
                    </div>

                    {/* SVG Trajectory Miniature for Graph inclusion */}
                    <div className="h-16 relative bg-[#09140e] border border-slate-900 rounded overflow-hidden">
                      <svg className="w-full h-full" viewBox="0 0 100 80" preserveAspectRatio="none">
                        {/* Shaded accuracy region */}
                        <polygon
                          points={`${scenario.playerStart.x},${80 - (scenario.playerStart.y + 6)} 100,${80 - (getPlayerYAtX(100) + 6)} 100,${80 - (getPlayerYAtX(100) - 6)} ${scenario.playerStart.x},${80 - (scenario.playerStart.y - 6)}`}
                          fill="rgba(245, 158, 11, 0.05)"
                        />
                        {/* Trajectory */}
                        <line 
                          x1={scenario.playerStart.x} 
                          y1={80 - scenario.playerStart.y} 
                          x2="100" 
                          y2={80 - getPlayerYAtX(100)} 
                          stroke="#f59e0b" 
                          strokeWidth="2" 
                          strokeDasharray="2, 2" 
                        />
                        {/* Start node */}
                        <circle cx={scenario.playerStart.x} cy={80 - scenario.playerStart.y} r="2.5" fill="#3b82f6" />
                        {/* End goal node */}
                        <circle cx="100" cy={80 - getPlayerYAtX(100)} r="3.5" fill="#10b981" />
                      </svg>
                      <div className="absolute top-1 left-2 text-[8px] font-mono text-slate-500">
                        Y(m) vs X(m)
                      </div>
                      <div className="absolute bottom-1 right-2 text-[8px] font-mono text-emerald-400/80">
                        GOAL ZONE
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="border-t border-slate-800 pt-3 mt-4 flex justify-between items-center text-[9px] text-slate-500 font-mono relative z-10">
                    <span>2026 WORLD CUP MATH SIMULATOR</span>
                    <span>성공 상태: {metrics.status === 'goal' ? '득점 성공' : '득점 유효 미달'}</span>
                  </div>
                </div>
              </div>

              {/* 2. TEXT SHARE BOX */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">텍스트 공유 리포트 (클립보드 복사 가능)</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
`[2026년 월드컵 수치 전술 리포트]
⚽ 대상 매치: 대한민국 🇰🇷 vs ${scenario.opponentFlag} ${scenario.opponent}
👤 담당 선수: ${scenario.playerName} (No.${scenario.playerNumber})
📐 일차함수 전술 방정식: y = ${m}x ${n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`}
🎯 득점 성공 확률 (xG): ${Math.round(metrics.xG * 100)}%
🔥 시뮬레이션 난이도: ${difficultyLevel}

[실시간 전술 궤적 그래프]
  Y (m)
  80 |
     |                     * (골대 안착!)
     |                   /
     |                 /
  ${scenario.playerStart.y} |     * (선수 시작점)
     |   /
   0 +-------------------------- X (m)
     0                         100

수학적 모델링으로 완성한 완벽한 공간 설계 전술! 지금 도전해보세요!`
                      );
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? '복사 완료!' : '텍스트 복사'}
                  </button>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-slate-300 max-h-48 overflow-y-auto whitespace-pre-wrap select-all leading-relaxed">
{`[2026년 월드컵 수치 전술 리포트]
⚽ 대상 매치: 대한민국 🇰🇷 vs ${scenario.opponentFlag} ${scenario.opponent}
👤 담당 선수: ${scenario.playerName} (No.${scenario.playerNumber})
📐 일차함수 전술 방정식: y = ${m}x ${n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`}
🎯 득점 성공 확률 (xG): ${Math.round(metrics.xG * 100)}%
🔥 시뮬레이션 난이도: ${difficultyLevel}

[실시간 전술 궤적 그래프]
  Y (m)
  80 |
     |                     * (골대 안착!)
     |                   /
     |                 /
  ${scenario.playerStart.y} |     * (선수 시작점)
     |   /
   0 +-------------------------- X (m)
     0                         100

수학적 모델링으로 완성한 완벽한 공간 설계 전술! 지금 도전해보세요!`}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-900/60 px-6 py-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setShowShareModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
