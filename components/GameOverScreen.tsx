import React from 'react';
import { GameStats } from '../types';

interface GameOverScreenProps {
  stats: GameStats;
  onRestart: () => void;
  onMenu: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ stats, onRestart, onMenu }) => {
  // Calculate Rank
  const getRank = () => {
    if (stats.score > 10000) return { rank: 'S', color: 'text-yellow-400', shadow: 'shadow-yellow-400/50', desc: 'LEGENDARY' };
    if (stats.score > 5000) return { rank: 'A', color: 'text-fuchsia-500', shadow: 'shadow-fuchsia-500/50', desc: 'MASTER' };
    if (stats.score > 2500) return { rank: 'B', color: 'text-cyan-400', shadow: 'shadow-cyan-400/50', desc: 'PRO' };
    return { rank: 'C', color: 'text-gray-400', shadow: 'shadow-gray-400/50', desc: 'ROOKIE' };
  };

  const { rank, color, shadow, desc } = getRank();

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in" />
      
      {/* Main Result Card */}
      <div className="relative z-10 w-full max-w-lg bg-[#0a0a0a] border border-gray-800 shadow-2xl clip-corner-br flex flex-col overflow-hidden animate-slide-up">
         
         {/* Header Stripe */}
         <div className="h-2 w-full bg-gradient-to-r from-red-600 via-red-500 to-transparent" />
         
         <div className="p-8 relative">
            {/* Watermark */}
            <div className="absolute top-0 right-0 text-[120px] font-black opacity-5 pointer-events-none select-none leading-none -mt-4 -mr-4" style={{ fontFamily: "'Black Ops One', cursive" }}>
               {rank}
            </div>

            {/* Title */}
            <div className="flex items-center space-x-4 mb-8">
               <div className="w-1 h-12 bg-red-600"></div>
               <div>
                  <h2 className="text-5xl font-black italic text-white tracking-tighter" style={{ fontFamily: "'Anton', sans-serif" }}>CRASHED</h2>
                  <p className="text-red-500 font-mono text-xs tracking-[0.3em] uppercase">Signal Lost</p>
               </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-6 mb-8">
               
               {/* Rank Box */}
               <div className="col-span-1 row-span-2 bg-white/5 border border-white/10 p-4 flex flex-col items-center justify-center relative group">
                  <div className="text-gray-500 text-[10px] uppercase tracking-widest font-mono absolute top-2 left-2">Rank</div>
                  <div className={`text-8xl font-black italic ${color} drop-shadow-xl scale-110 group-hover:scale-125 transition-transform duration-300`} style={{ fontFamily: "'Black Ops One', cursive" }}>
                     {rank}
                  </div>
                  <div className={`text-xs font-bold tracking-widest ${color} mt-2`}>{desc}</div>
               </div>

               {/* Score Box */}
               <div className="bg-black/40 border-l-2 border-cyan-500 p-3">
                  <div className="text-cyan-500 text-[10px] uppercase tracking-widest font-mono mb-1">Total Score</div>
                  <div className="text-2xl text-white font-bold font-mono">{stats.score.toLocaleString()}</div>
               </div>

               {/* Combo Box */}
               <div className="bg-black/40 border-l-2 border-fuchsia-500 p-3">
                  <div className="text-fuchsia-500 text-[10px] uppercase tracking-widest font-mono mb-1">Max Chain</div>
                  <div className="text-2xl text-white font-bold font-mono">x{stats.maxCombo}</div>
               </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
               <button 
                  onClick={onRestart}
                  className="flex-1 h-12 bg-white hover:bg-cyan-400 text-black font-black uppercase tracking-wider text-lg clip-slant-left transition-colors flex items-center justify-center"
               >
                  Retry
               </button>
               <button 
                  onClick={onMenu}
                  className="flex-1 h-12 border border-white/20 hover:bg-white/10 text-white font-bold uppercase tracking-wider text-sm clip-slant-right transition-colors"
               >
                  Menu
               </button>
            </div>
         </div>
         
         {/* Footer Tech Lines */}
         <div className="h-8 bg-black border-t border-gray-800 flex items-center px-4 space-x-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <div className="text-[10px] text-gray-600 font-mono">CONNECTION TERMINATED // ERROR_404</div>
         </div>
      </div>

      <style>{`
        .animate-slide-up { animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp {
            from { opacity: 0; transform: translateY(50px) scale(0.9); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};