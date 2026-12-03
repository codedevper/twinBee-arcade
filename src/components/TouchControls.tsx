import React, { useRef, useState, useEffect } from 'react';
import { TwinBeeEngine } from '../game/engine';

interface TouchControlsProps {
  engine: TwinBeeEngine | null;
}

export const TouchControls: React.FC<TouchControlsProps> = ({ engine }) => {
  const [autoFire, setAutoFire] = useState(false);
  const autoFireIntervalRef = useRef<number | null>(null);

  // Auto fire loop
  useEffect(() => {
    if (autoFire && engine && engine.status === 'PLAYING') {
      autoFireIntervalRef.current = window.setInterval(() => {
        if (engine && engine.p1.active) {
          engine.firePlayerGun(engine.p1);
        }
      }, 180);
    } else {
      if (autoFireIntervalRef.current) {
        clearInterval(autoFireIntervalRef.current);
        autoFireIntervalRef.current = null;
      }
    }

    return () => {
      if (autoFireIntervalRef.current) {
        clearInterval(autoFireIntervalRef.current);
      }
    };
  }, [autoFire, engine]);

  const handleDirStart = (dir: string) => {
    if (!engine) return;
    if (dir === 'up') engine.keys['KeyW'] = true;
    if (dir === 'down') engine.keys['KeyS'] = true;
    if (dir === 'left') engine.keys['KeyA'] = true;
    if (dir === 'right') engine.keys['KeyD'] = true;
  };

  const handleDirEnd = (dir: string) => {
    if (!engine) return;
    if (dir === 'up') engine.keys['KeyW'] = false;
    if (dir === 'down') engine.keys['KeyS'] = false;
    if (dir === 'left') engine.keys['KeyA'] = false;
    if (dir === 'right') engine.keys['KeyD'] = false;
  };

  const handleShootStart = () => {
    if (!engine) return;
    engine.keys['KeyJ'] = true;
    if (engine.p1.active) {
      engine.firePlayerGun(engine.p1);
    }
  };

  const handleShootEnd = () => {
    if (!engine) return;
    engine.keys['KeyJ'] = false;
  };

  const handleBombStart = () => {
    if (!engine) return;
    engine.keys['KeyK'] = true;
    if (engine.p1.active) {
      engine.dropPlayerBomb(engine.p1);
    }
  };

  const handleBombEnd = () => {
    if (!engine) return;
    engine.keys['KeyK'] = false;
  };

  return (
    <div className="flex md:hidden items-center justify-between px-4 py-3 bg-slate-900/90 border-t border-slate-800 select-none touch-none w-full max-w-[480px]">
      {/* 8-Way D-Pad */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        {/* Up */}
        <button
          className="absolute top-0 w-9 h-9 bg-slate-800 active:bg-sky-600 rounded-t-lg border border-slate-700 flex items-center justify-center text-slate-300 active:text-white"
          onTouchStart={() => handleDirStart('up')}
          onTouchEnd={() => handleDirEnd('up')}
          onMouseDown={() => handleDirStart('up')}
          onMouseUp={() => handleDirEnd('up')}
          aria-label="Up"
        >
          ▲
        </button>
        {/* Down */}
        <button
          className="absolute bottom-0 w-9 h-9 bg-slate-800 active:bg-sky-600 rounded-b-lg border border-slate-700 flex items-center justify-center text-slate-300 active:text-white"
          onTouchStart={() => handleDirStart('down')}
          onTouchEnd={() => handleDirEnd('down')}
          onMouseDown={() => handleDirStart('down')}
          onMouseUp={() => handleDirEnd('down')}
          aria-label="Down"
        >
          ▼
        </button>
        {/* Left */}
        <button
          className="absolute left-0 w-9 h-9 bg-slate-800 active:bg-sky-600 rounded-l-lg border border-slate-700 flex items-center justify-center text-slate-300 active:text-white"
          onTouchStart={() => handleDirStart('left')}
          onTouchEnd={() => handleDirEnd('left')}
          onMouseDown={() => handleDirStart('left')}
          onMouseUp={() => handleDirEnd('left')}
          aria-label="Left"
        >
          ◀
        </button>
        {/* Right */}
        <button
          className="absolute right-0 w-9 h-9 bg-slate-800 active:bg-sky-600 rounded-r-lg border border-slate-700 flex items-center justify-center text-slate-300 active:text-white"
          onTouchStart={() => handleDirStart('right')}
          onTouchEnd={() => handleDirEnd('right')}
          onMouseDown={() => handleDirStart('right')}
          onMouseUp={() => handleDirEnd('right')}
          aria-label="Right"
        >
          ▶
        </button>
        {/* Center Pivot */}
        <div className="w-8 h-8 bg-slate-950 rounded-md border border-slate-800" />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        {/* Auto Fire Toggle */}
        <button
          onClick={() => setAutoFire(!autoFire)}
          className={`px-2.5 py-1.5 rounded text-[10px] font-mono tracking-wider transition-colors ${
            autoFire
              ? 'bg-amber-500 text-slate-950 font-bold'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          AUTO {autoFire ? 'ON' : 'OFF'}
        </button>

        {/* Bomb Button (Button 2) */}
        <button
          onTouchStart={handleBombStart}
          onTouchEnd={handleBombEnd}
          onMouseDown={handleBombStart}
          onMouseUp={handleBombEnd}
          className="w-14 h-14 rounded-full bg-amber-600 active:bg-amber-400 border-2 border-amber-300 shadow-lg flex flex-col items-center justify-center text-white active:scale-95 transition-transform"
          aria-label="Drop Bomb"
        >
          <span className="text-[10px] font-['Press_Start_2P']">BOMB</span>
          <span className="text-[8px] text-amber-200">GROUND</span>
        </button>

        {/* Shoot Button (Button 1) */}
        <button
          onTouchStart={handleShootStart}
          onTouchEnd={handleShootEnd}
          onMouseDown={handleShootStart}
          onMouseUp={handleShootEnd}
          className="w-16 h-16 rounded-full bg-sky-600 active:bg-sky-400 border-2 border-sky-300 shadow-lg flex flex-col items-center justify-center text-white active:scale-95 transition-transform"
          aria-label="Air Shoot"
        >
          <span className="text-[11px] font-['Press_Start_2P']">SHOT</span>
          <span className="text-[8px] text-sky-200">AIR</span>
        </button>
      </div>
    </div>
  );
};
