import React from 'react';

interface BridgeSilhouetteProps {
  playerX: number;
  isGameOver: boolean;
  introProgress?: number; // 0 (start) -> 1 (gameplay)
}

export const BridgeSilhouette: React.FC<BridgeSilhouetteProps> = ({ playerX, isGameOver, introProgress = 1 }) => {
  // Parallax effect
  const parallaxX = 50 + (playerX - 50) * 0.2; 

  // Intro Animation Transforms
  // Start: Lower down (simulating close up), Larger scale
  // End: Top of screen, Normal scale
  const startY = 40; // Starts 40% down the screen
  const currentY = startY * (1 - introProgress);
  const scale = 1 + (1 - introProgress) * 0.5; // Starts 1.5x scale
  const opacity = 0.8 + (introProgress * 0.2); // Starts slightly transparent

  return (
    <div 
      className="absolute left-0 w-full h-48 z-20 pointer-events-none transition-transform duration-75 ease-out"
      style={{
        top: `${currentY}%`,
        transform: `scale(${scale})`,
        transformOrigin: 'center bottom',
        opacity: opacity
      }}
    >
      {/* Bridge Railing */}
      <div className="absolute bottom-0 w-full h-8 bg-black border-t-2 border-slate-800 flex justify-between items-end px-4 shadow-2xl">
         {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-2 h-full bg-slate-900 mx-1"></div>
         ))}
      </div>

      {/* The Man */}
      <div 
        className="absolute bottom-4 w-12 h-24 bg-black transition-transform duration-75 ease-out"
        style={{ 
          left: `${parallaxX}%`,
          transform: `translateX(-50%) ${isGameOver ? 'rotate(10deg) translateY(10px)' : ''}`,
        }}
      >
        {/* Head */}
        <div className="w-6 h-6 bg-black rounded-full absolute -top-4 left-1/2 -translate-x-1/2" />
        {/* Body/Coat */}
        <div className="w-full h-full bg-black relative">
            {/* Coat flapping */}
            <div className="absolute bottom-0 -right-2 w-4 h-12 bg-black skew-x-12 origin-top animate-pulse" />
        </div>
        {/* Cigarette glow */}
        {!isGameOver && (
          <div className="absolute -top-1 left-2 w-1 h-1 bg-orange-500 rounded-full shadow-[0_0_10px_4px_rgba(249,115,22,0.8)] animate-pulse" />
        )}
      </div>

      {/* Lamp Post Light Source - Volumetric feel */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-900 rounded-full blur-[100px] opacity-30 -z-10 mix-blend-screen" />
    </div>
  );
};