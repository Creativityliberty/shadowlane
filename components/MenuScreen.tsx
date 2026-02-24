import React, { useState, useEffect } from 'react';

interface MenuScreenProps {
  onStart: () => void;
  highScore: number;
}

export const MenuScreen: React.FC<MenuScreenProps> = ({ onStart, highScore }) => {
  const [stage, setStage] = useState<'PRESS_KEY' | 'MAIN'>('PRESS_KEY');

  useEffect(() => {
    const handleInteraction = () => {
      if (stage === 'PRESS_KEY') {
        setStage('MAIN');
      }
    };
    window.addEventListener('keydown', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('click', handleInteraction);
    return () => {
      window.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('click', handleInteraction);
    };
  }, [stage]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden">
      {/* Dynamic Background with Overlay */}
      <div className="absolute inset-0 bg-black">
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1495571661608-59c6c51848de?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center opacity-30 contrast-125 saturate-0 mix-blend-screen" />
         <div className="absolute inset-0 bg-gradient-to-t from-black via-black/90 to-black/40" />
         {/* Grid lines */}
         <div className="absolute inset-0 bg-[linear-gradient(rgba(100,100,100,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(100,100,100,0.1)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
      </div>

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        
        {/* Title Section */}
        <div className="mb-16 relative group cursor-default">
          <div className="relative z-10 text-center">
             <h1 className="text-8xl md:text-9xl font-black italic tracking-tighter leading-[0.8] text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-2xl" 
                 style={{ fontFamily: "'Black Ops One', cursive" }}>
               SHADOW<br/>
               <span className="text-cyan-400">LANE</span>
             </h1>
          </div>
          {/* Glitch Shadows */}
          <div className="absolute top-0 left-1 w-full h-full text-fuchsia-600 opacity-50 mix-blend-screen blur-[1px] -z-10 animate-pulse" 
               style={{ fontFamily: "'Black Ops One', cursive", lineHeight: 0.8 }}>
            SHADOW<br/>LANE
          </div>
          <div className="absolute top-1 -left-1 w-full h-full text-cyan-600 opacity-50 mix-blend-screen blur-[1px] -z-10 animate-glitch-1" 
               style={{ fontFamily: "'Black Ops One', cursive", lineHeight: 0.8 }}>
            SHADOW<br/>LANE
          </div>
        </div>

        {stage === 'PRESS_KEY' ? (
          <div className="animate-bounce mt-8">
             <div className="bg-white/10 backdrop-blur-sm border border-white/20 px-8 py-2 transform -skew-x-12">
                <span className="text-cyan-400 font-bold font-mono text-xl tracking-[0.3em] blink-cursor block transform skew-x-12">
                   TAP TO START
                </span>
             </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-6 animate-fade-in-up w-full px-8">
            {/* Start Button */}
            <button 
              onClick={onStart}
              className="group relative w-full md:w-80 h-16 bg-transparent border-0 outline-none cursor-pointer perspective-1000"
            >
              <div className="absolute inset-0 bg-yellow-400 transform -skew-x-12 transition-transform group-hover:scale-105 group-hover:bg-yellow-300 shadow-[0_0_20px_rgba(250,204,21,0.5)] border-2 border-yellow-200"></div>
              <div className="absolute inset-0 flex items-center justify-center transform -skew-x-12">
                 <span className="text-black font-black text-3xl uppercase tracking-widest italic" style={{ fontFamily: "'Anton', sans-serif" }}>
                    Start Run
                 </span>
              </div>
              {/* Decorative elements on button */}
              <div className="absolute top-0 right-0 w-4 h-4 bg-black/20 transform -skew-x-12" />
              <div className="absolute bottom-0 left-0 w-4 h-4 bg-black/20 transform -skew-x-12" />
            </button>
            
            {/* Secondary Buttons */}
            <div className="flex space-x-4 mt-4">
              <button className="px-8 py-2 border border-gray-600 bg-black/50 hover:bg-white/10 text-gray-400 hover:text-white font-mono uppercase text-sm tracking-widest transition-all clip-corner-br">
                Settings
              </button>
              <button className="px-8 py-2 border border-gray-600 bg-black/50 hover:bg-white/10 text-gray-400 hover:text-white font-mono uppercase text-sm tracking-widest transition-all clip-corner-br">
                Credits
              </button>
            </div>
            
            {/* Footer Stats */}
            <div className="mt-12 flex items-center space-x-4">
               <div className="h-px w-12 bg-gray-700"></div>
               <div className="text-gray-500 font-mono text-xs uppercase tracking-widest">
                  System: Online <span className="text-cyan-500 mx-2">●</span> Best: {highScore}
               </div>
               <div className="h-px w-12 bg-gray-700"></div>
            </div>
          </div>
        )}
      </div>

      {/* Decorative Corners */}
      <div className="absolute top-8 left-8 w-32 h-32 border-l-2 border-t-2 border-white/20 rounded-tl-3xl pointer-events-none" />
      <div className="absolute bottom-8 right-8 w-32 h-32 border-r-2 border-b-2 border-white/20 rounded-br-3xl pointer-events-none" />
      
      <style>{`
        .animate-fade-in-up { animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(40px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};