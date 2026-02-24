import React from 'react';
import { GameStats } from '../types';

interface UILayerProps {
  stats: GameStats;
  isShadowRush: boolean;
  visible: boolean;
}

export const UILayer: React.FC<UILayerProps> = ({ stats, isShadowRush, visible }) => {
  if (!visible) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-50 p-4 md:p-6 flex flex-col justify-between">
      
      {/* TOP HEADER */}
      <div className="flex justify-between items-start">
        
        {/* SCORE PANEL (Left) */}
        <div className="flex flex-col items-start perspective-500">
           <div className="transform origin-top-left skew-x-[-12deg] bg-black/80 border-l-4 border-cyan-500 px-6 py-2 shadow-[0_5px_15px_rgba(0,0,0,0.5)] backdrop-blur-md">
              <div className="transform skew-x-[12deg]">
                 <div className="text-cyan-500 text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase font-mono mb-[-4px]">Current Score</div>
                 <div className="text-white text-3xl md:text-5xl font-black tracking-tighter" style={{ fontFamily: "'Orbitron', sans-serif" }}>
                    {stats.score.toString().padStart(6, '0')}
                 </div>
              </div>
           </div>
           
           {/* Distance Tag */}
           <div className="mt-1 ml-4 bg-cyan-900/40 px-3 py-0.5 text-[10px] font-mono text-cyan-200 border border-cyan-500/30 transform skew-x-[-12deg]">
              <span className="block transform skew-x-[12deg]">DIST: {(stats.distance / 100).toFixed(1)}KM</span>
           </div>
        </div>

        {/* COMBO PANEL (Right) */}
        <div className={`flex flex-col items-end transition-all duration-300 ${stats.combo > 1 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
           <div className="transform origin-top-right skew-x-[12deg] bg-gradient-to-l from-fuchsia-900/80 to-black/80 border-r-4 border-fuchsia-500 px-6 py-2 shadow-[0_5px_15px_rgba(0,0,0,0.5)] backdrop-blur-md">
              <div className="transform skew-x-[-12deg] text-right">
                 <div className="text-fuchsia-400 text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase font-mono mb-[-4px]">
                    {isShadowRush ? <span className="text-yellow-400 animate-pulse">MAX CHAIN</span> : 'Combo Chain'}
                 </div>
                 <div className="flex items-baseline justify-end space-x-1">
                    <span className="text-2xl text-gray-400 font-bold italic">x</span>
                    <span className={`text-4xl md:text-6xl font-black italic ${isShadowRush ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]' : 'text-white'}`} 
                          style={{ fontFamily: "'Black Ops One', cursive" }}>
                       {stats.combo}
                    </span>
                 </div>
              </div>
           </div>
           
           {/* Shadow Rush Bar */}
           {isShadowRush && (
             <div className="mt-2 h-2 w-32 bg-gray-800 rounded-full overflow-hidden skew-x-[12deg] border border-yellow-500/30">
                <div className="h-full bg-yellow-400 w-full animate-pulse shadow-[0_0_10px_rgba(250,204,21,0.8)]"></div>
             </div>
           )}
        </div>
      </div>

      {/* SHADOW RUSH FULLSCREEN EFFECT */}
      {isShadowRush && (
        <>
           <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-80" />
           <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent opacity-80" />
           <div className="absolute top-1/2 left-4 -translate-y-1/2 w-1 h-32 bg-cyan-500/50 rounded-full blur-md" />
           <div className="absolute top-1/2 right-4 -translate-y-1/2 w-1 h-32 bg-fuchsia-500/50 rounded-full blur-md" />
        </>
      )}

      {/* BOTTOM UI (High Score) */}
      <div className="w-full flex justify-center opacity-80">
         {stats.highScore > 0 && (
            <div className="bg-black/60 px-4 py-1 rounded-full border border-white/10 backdrop-blur-sm">
               <span className="text-[10px] text-yellow-500 font-mono font-bold tracking-widest uppercase">
                  Target: {stats.highScore}
               </span>
            </div>
         )}
      </div>
    </div>
  );
};