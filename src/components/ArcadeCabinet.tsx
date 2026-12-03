import React, { useRef, useEffect, useState } from 'react';
import { Volume2, VolumeX, HelpCircle, Monitor, Play, RotateCcw } from 'lucide-react';
import { TwinBeeEngine } from '../game/engine';
import { HUD } from './HUD';
import { TouchControls } from './TouchControls';
import { RulesModal } from './RulesModal';
import { sound } from '../services/sound';
import { GameMode } from '../types/game';
import marqueeImg from '../assets/images/twinbee_marquee_1791818674579.jpg';

export const ArcadeCabinet: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TwinBeeEngine | null>(null);

  const [scanlines, setScanlines] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [, setTick] = useState(0);

  // Initialize engine
  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new TwinBeeEngine(canvasRef.current);
    engineRef.current = engine;

    engine.onStateUpdate = () => {
      setTick((t) => t + 1);
    };

    engine.startLoop();

    return () => {
      engine.stopLoop();
    };
  }, []);

  const engine = engineRef.current;

  const handleStartGame = (mode: GameMode) => {
    if (!engine) return;
    engine.setMode(mode);
    engine.startGame();
    setTick((t) => t + 1);
  };

  const handleToggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 p-2 sm:p-4 text-slate-100 select-none">
      {/* Arcade Cabinet Frame */}
      <div className="flex flex-col items-center w-full max-w-[540px] bg-slate-900 border-4 border-slate-800 rounded-2xl shadow-[0_0_50px_rgba(37,99,235,0.25)] overflow-hidden">
        {/* Top Marquee Header */}
        <div className="relative w-full h-24 sm:h-28 overflow-hidden border-b-4 border-slate-800 bg-slate-950">
          <img
            src={marqueeImg}
            alt="TwinBee Arcade Marquee"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-90 hover:opacity-100 transition-opacity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/40 pointer-events-none" />
          <div className="absolute bottom-1 right-2 text-[9px] font-mono text-amber-300 drop-shadow">
            KONAMI 1985 RECREATION
          </div>
        </div>

        {/* Quick Toolbar */}
        <div className="w-full bg-slate-950/90 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRulesOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
              <span>How To Play</span>
            </button>
            <button
              onClick={() => setScanlines(!scanlines)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors ${
                scanlines
                  ? 'bg-sky-950 text-sky-300 border border-sky-800'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>CRT {scanlines ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleSound}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              aria-label="Toggle Sound"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>
            {engine && engine.status === 'PLAYING' && (
              <button
                onClick={() => engine.pauseGame()}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono"
              >
                PAUSE
              </button>
            )}
          </div>
        </div>

        {/* Arcade Screen Container */}
        <div className="relative w-full aspect-[3/4] max-h-[640px] bg-slate-950 flex items-center justify-center overflow-hidden">
          {/* Main 2D Canvas */}
          <canvas
            ref={canvasRef}
            width={480}
            height={640}
            className="w-full h-full object-contain image-rendering-pixelated"
          />

          {/* CRT Scanline Filter Overlay */}
          {scanlines && (
            <div
              className="absolute inset-0 pointer-events-none opacity-40 z-30"
              style={{
                background:
                  'repeating-linear-gradient(rgba(0, 0, 0, 0.4) 0px, rgba(0, 0, 0, 0.4) 1px, transparent 2px, transparent 3px)',
              }}
            />
          )}

          {/* HUD Overlay */}
          {engine && engine.status === 'PLAYING' && (
            <HUD
              p1={engine.p1}
              p2={engine.p2}
              highScore={engine.highScore}
              stage={engine.stage}
              coOpLink={engine.coOpLink}
              ambulanceActive={!!engine.ambulance && engine.ambulance.active}
            />
          )}

          {/* Title Screen Overlay */}
          {(!engine || engine.status === 'TITLE') && (
            <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center z-40">
              <div className="mb-4">
                <span className="text-4xl">🐝</span>
                <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-pink-400 to-yellow-300 font-['Press_Start_2P'] mt-2 tracking-wider drop-shadow-md">
                  TWINBEE
                </h1>
                <p className="text-[10px] font-['Press_Start_2P'] text-amber-300 mt-2">
                  ~ CUTE 'EM UP ARCADE ~
                </p>
              </div>

              {/* High Score */}
              <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg mb-6 font-['Press_Start_2P'] text-[10px]">
                <span className="text-slate-400">HIGH SCORE: </span>
                <span className="text-yellow-400 tracking-widest">
                  {engine ? engine.highScore.toString().padStart(6, '0') : '020000'}
                </span>
              </div>

              {/* Mode Selection */}
              <div className="flex flex-col gap-2.5 w-full max-w-xs font-['Press_Start_2P'] text-[10px]">
                <button
                  onClick={() => handleStartGame('1P_SOLO')}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white rounded-lg shadow-lg transition-transform"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>1P SOLO (TWINBEE)</span>
                </button>

                <button
                  onClick={() => handleStartGame('1P_AI')}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-purple-600 hover:bg-purple-500 active:scale-95 text-white rounded-lg shadow-lg transition-transform"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>1P + AI WINGMAN</span>
                </button>

                <button
                  onClick={() => handleStartGame('2P_COOP')}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-pink-600 hover:bg-pink-500 active:scale-95 text-white rounded-lg shadow-lg transition-transform"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>2P SIMULTANEOUS CO-OP</span>
                </button>
              </div>

              <div className="mt-6 text-[9px] text-slate-400 space-y-1">
                <p>1P: WASD + [J] Shoot, [K] Bomb</p>
                <p>2P: Arrows + [Num 1] Shoot, [Num 2] Bomb</p>
                <p className="text-amber-400">Align with your partner for Joint Attacks!</p>
              </div>
            </div>
          )}

          {/* Pause Overlay */}
          {engine && engine.status === 'PAUSED' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center z-40 font-['Press_Start_2P']">
              <h2 className="text-xl text-yellow-400 mb-4 animate-pulse">PAUSED</h2>
              <button
                onClick={() => engine.pauseGame()}
                className="px-4 py-2 bg-sky-600 text-white rounded text-xs hover:bg-sky-500"
              >
                RESUME GAME
              </button>
            </div>
          )}

          {/* Game Over Overlay */}
          {engine && engine.status === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center z-40 font-['Press_Start_2P']">
              <h2 className="text-xl text-red-500 mb-2">GAME OVER</h2>
              <p className="text-xs text-slate-400 mb-4">TRY AGAIN!</p>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg mb-6 text-[10px] space-y-2">
                <div>
                  <span className="text-slate-400">FINAL SCORE: </span>
                  <span className="text-yellow-400 tracking-wider">
                    {engine.score.toString().padStart(6, '0')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">STAGE REACHED: </span>
                  <span className="text-emerald-400">{engine.stage}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full max-w-xs text-[10px]">
                <button
                  onClick={() => engine.restartGame()}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>PLAY AGAIN</span>
                </button>
                <button
                  onClick={() => {
                    engine.status = 'TITLE';
                    setTick((t) => t + 1);
                  }}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[9px]"
                >
                  TITLE SCREEN
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Touch Controls (Visible on mobile/tablet screens) */}
        <TouchControls engine={engine} />

        {/* Cabinet Bottom Coin Slot / Free Play Footer */}
        <div className="w-full bg-slate-950 border-t-2 border-slate-800 px-4 py-3 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>CREDIT 00 / FREE PLAY</span>
          </div>
          <div className="flex items-center gap-3">
            <span>© 1985 KONAMI</span>
          </div>
        </div>
      </div>

      {/* Rules Modal */}
      <RulesModal isOpen={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
};
