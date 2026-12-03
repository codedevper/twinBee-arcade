import React from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl p-6 text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🐝</span>
            <div>
              <h2 className="text-xl font-bold text-white font-['Press_Start_2P'] text-[13px] tracking-wide">
                TWINBEE ARCADE GUIDE
              </h2>
              <p className="text-xs text-slate-400 mt-1">Authentic 1985 Konami Cute 'Em Up Rules</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6 text-sm">
          {/* Controls */}
          <section className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80">
            <h3 className="text-amber-400 font-bold text-xs uppercase tracking-wider mb-2 font-['Press_Start_2P']">
              Controls & Dual Weapons
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                <span className="text-sky-400 font-bold">1P TwinBee (Blue)</span>
                <p className="text-slate-300 mt-1">Move: <span className="text-amber-300">W, A, S, D</span></p>
                <p className="text-slate-300">Air Shot: <span className="text-amber-300">J</span> or <span className="text-amber-300">Space</span></p>
                <p className="text-slate-300">Ground Bomb: <span className="text-amber-300">K</span> or <span className="text-amber-300">X</span></p>
              </div>
              <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                <span className="text-pink-400 font-bold">2P WinBee (Pink)</span>
                <p className="text-slate-300 mt-1">Move: <span className="text-amber-300">Arrow Keys</span></p>
                <p className="text-slate-300">Air Shot: <span className="text-amber-300">Numpad 1</span> or <span className="text-amber-300">L</span></p>
                <p className="text-slate-300">Ground Bomb: <span className="text-amber-300">Numpad 2</span> or <span className="text-amber-300">;</span></p>
              </div>
            </div>
          </section>

          {/* Bell Juggling System */}
          <section className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80">
            <h3 className="text-yellow-400 font-bold text-xs uppercase tracking-wider mb-2 font-['Press_Start_2P']">
              The Bell Juggling Power-Up System
            </h3>
            <p className="text-xs text-slate-300 mb-3">
              Shoot floating clouds to uncover hidden bells. Continue shooting the bell as it falls to juggle it upward.
              Every <strong className="text-white">5 shots</strong> changes its color in cycle:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2.5 p-2 bg-yellow-950/30 border border-yellow-800/40 rounded">
                <span className="text-xl">🔔</span>
                <div>
                  <strong className="text-yellow-400">Yellow Bell</strong>
                  <p className="text-slate-400 text-[11px]">Successive bonus points: 500 → 1,000 → 2,000 → 4,000 → 10,000 pts!</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2 bg-slate-800/40 border border-slate-700/40 rounded">
                <span className="text-xl">🔔</span>
                <div>
                  <strong className="text-white">White Bell</strong>
                  <p className="text-slate-400 text-[11px]">Twin Cannon: fires dual parallel rapid shots.</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2 bg-blue-950/30 border border-blue-800/40 rounded">
                <span className="text-xl">🔔</span>
                <div>
                  <strong className="text-blue-400">Blue Bell</strong>
                  <p className="text-slate-400 text-[11px]">Speed Up: increases ship speed (up to 5 levels).</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2 bg-emerald-950/30 border border-emerald-800/40 rounded">
                <span className="text-xl">🔔</span>
                <div>
                  <strong className="text-emerald-400">Green Bell</strong>
                  <p className="text-slate-400 text-[11px]">Shadow Clones: 2 ghost ships mirror your firepower.</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2 bg-red-950/30 border border-red-800/40 rounded">
                <span className="text-xl">🔔</span>
                <div>
                  <strong className="text-red-400">Red Bell</strong>
                  <p className="text-slate-400 text-[11px]">Barrier Shield: surrounds ship with defensive energy.</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2 bg-purple-950/30 border border-purple-800/40 rounded">
                <span className="text-xl">✨</span>
                <div>
                  <strong className="text-purple-300">Ground Star & Flashing Bell</strong>
                  <p className="text-slate-400 text-[11px]">Star clears all screen enemies. Flashing Bell gives 3-Way Gun!</p>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-amber-300/90 mt-2 italic">
              * Note: The Green Bell (Shadows) and Red Bell (Barrier) cannot be combined.
            </p>
          </section>

          {/* Arm Damage & Ambulance */}
          <section className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80">
            <h3 className="text-rose-400 font-bold text-xs uppercase tracking-wider mb-2 font-['Press_Start_2P']">
              Arm Damage & Flying Ambulance
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              <p>
                • <strong>Direct Center Hit:</strong> Striking the cockpit causes the player to lose a life.
              </p>
              <p>
                • <strong>Side Hit:</strong> Striking either side blows off that boxing-glove arm!
              </p>
              <p>
                • <strong>Both Arms Lost:</strong> The ship completely loses the ability to throw ground bombs!
              </p>
              <p>
                • <strong>Ambulance Dispatch:</strong> The <em>first time</em> both arms are lost, a flying ambulance swoops in with sirens wailing. Navigate your ship to touch the ambulance to repair both arms!
              </p>
              <p>
                • <strong>No Second Chance:</strong> If the ship loses both arms for a <em>second time</em> in the same life, no ambulance will arrive.
              </p>
            </div>
          </section>

          {/* 2-Player Co-op Joint Attacks */}
          <section className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80">
            <h3 className="text-sky-400 font-bold text-xs uppercase tracking-wider mb-2 font-['Press_Start_2P']">
              2-Player Co-Op Joint Attacks
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              <p>
                • <strong>Horizontal Alignment:</strong> Fly side by side to link energy and unleash a massive continuous <strong className="text-amber-300">Twin Fire Wave</strong>!
              </p>
              <p>
                • <strong>Vertical Alignment:</strong> Fly in tandem front-to-back to unleash a high-density <strong className="text-sky-300">Tandem Spread Laser</strong>!
              </p>
              <p>
                • <strong>Friendly Bumping:</strong> Colliding with your wingman lets you playfully bump and push each other!
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold tracking-wide transition-colors"
          >
            Got It, Let's Play!
          </button>
        </div>
      </div>
    </div>
  );
};
