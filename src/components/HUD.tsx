import React from 'react';
import { PlayerState, CoOpLinkState } from '../types/game';

interface HUDProps {
  p1: PlayerState;
  p2: PlayerState;
  highScore: number;
  stage: number;
  coOpLink: CoOpLinkState;
  ambulanceActive: boolean;
}

export const HUD: React.FC<HUDProps> = ({
  p1,
  p2,
  highScore,
  stage,
  coOpLink,
  ambulanceActive,
}) => {
  return (
    <div className="absolute inset-x-0 top-0 pointer-events-none p-3 font-['Press_Start_2P'] text-[10px] select-none text-white z-20">
      {/* Top Score Strip */}
      <div className="flex justify-between items-start mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
        {/* 1P TwinBee */}
        <div className="flex flex-col gap-1 text-sky-400">
          <div className="flex items-center gap-2">
            <span className="text-yellow-300">1UP</span>
            <span className="text-white tracking-widest">{p1.score.toString().padStart(6, '0')}</span>
          </div>
          {/* Lives & Arms */}
          <div className="flex items-center gap-2 text-[8px]">
            <div className="flex items-center gap-1">
              <span className="text-slate-400">L:</span>
              <span className="text-amber-300">{'♥'.repeat(Math.max(0, p1.lives))}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400">ARMS:</span>
              <span className={p1.leftArm ? 'text-emerald-400' : 'text-red-500 font-bold'}>
                {p1.leftArm ? 'L✓' : 'L✗'}
              </span>
              <span className={p1.rightArm ? 'text-emerald-400' : 'text-red-500 font-bold'}>
                {p1.rightArm ? 'R✓' : 'R✗'}
              </span>
            </div>
            {/* Speed & Shield */}
            {p1.speedLevel > 1 && (
              <span className="text-sky-300">SPD {p1.speedLevel}</span>
            )}
            {p1.barrierHp > 0 && (
              <span className="text-rose-400">SHIELD {p1.barrierHp}</span>
            )}
            {p1.shadowCount > 0 && (
              <span className="text-emerald-300">GHOSTS</span>
            )}
          </div>
        </div>

        {/* Center High Score & Stage */}
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="text-amber-400 text-[8px] tracking-wider">HIGH SCORE</span>
          <span className="text-white tracking-widest">{highScore.toString().padStart(6, '0')}</span>
          <span className="text-emerald-400 text-[8px]">STAGE {stage}</span>
        </div>

        {/* 2P WinBee */}
        <div className="flex flex-col items-end gap-1 text-pink-400">
          {p2.active ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-pink-300">2UP</span>
                <span className="text-white tracking-widest">{p2.score.toString().padStart(6, '0')}</span>
              </div>
              <div className="flex items-center gap-2 text-[8px]">
                <div className="flex items-center gap-1">
                  <span className="text-slate-400">L:</span>
                  <span className="text-pink-300">{'♥'.repeat(Math.max(0, p2.lives))}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={p2.leftArm ? 'text-emerald-400' : 'text-red-500 font-bold'}>
                    {p2.leftArm ? 'L✓' : 'L✗'}
                  </span>
                  <span className={p2.rightArm ? 'text-emerald-400' : 'text-red-500 font-bold'}>
                    {p2.rightArm ? 'R✓' : 'R✗'}
                  </span>
                </div>
                {p2.speedLevel > 1 && (
                  <span className="text-pink-300">SPD {p2.speedLevel}</span>
                )}
                {p2.barrierHp > 0 && (
                  <span className="text-rose-400">SHIELD {p2.barrierHp}</span>
                )}
              </div>
            </>
          ) : (
            <div className="text-[9px] text-slate-500 animate-pulse">2P JOINABLE</div>
          )}
        </div>
      </div>

      {/* Active Alerts Banner */}
      <div className="flex flex-col items-center gap-1">
        {coOpLink.isLinked && (
          <div className="bg-amber-500/80 text-black px-2 py-0.5 rounded text-[8px] tracking-wider animate-pulse">
            ★ CO-OP {coOpLink.orientation === 'horizontal' ? 'TWIN FIRE WAVE' : 'TANDEM SPREAD'} ACTIVE! ★
          </div>
        )}

        {ambulanceActive && (
          <div className="bg-sky-500/80 text-white px-2 py-0.5 rounded text-[8px] tracking-wider animate-bounce">
            🚑 AMBULANCE INCOMING - TOUCH TO REPAIR ARMS!
          </div>
        )}

        {(!p1.leftArm && !p1.rightArm && p1.ambulanceUsedCount > 0 && !ambulanceActive) && (
          <div className="bg-red-600/80 text-white px-2 py-0.5 rounded text-[8px]">
            ⚠️ NO BOMBS - NO MORE AMBULANCE!
          </div>
        )}
      </div>
    </div>
  );
};
