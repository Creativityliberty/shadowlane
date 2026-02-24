import React from 'react';
import { Obstacle, ObstacleType, PopText } from '../types';
import { PLAYER_HEIGHT, PLAYER_WIDTH, PLAYER_Y_POS } from '../constants';

interface RoadLayerProps {
  playerX: number;
  obstacles: Obstacle[];
  popTexts: PopText[];
  roadOffset: number;
  isShadowRush: boolean;
  introProgress?: number; // 0 -> 1
}

export const RoadLayer: React.FC<RoadLayerProps> = ({ playerX, obstacles, popTexts, roadOffset, isShadowRush, introProgress = 1 }) => {
  
  const getObstacleStyle = (obs: Obstacle) => {
    let color = 'bg-red-600';
    let headlightColor = 'bg-yellow-100';
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let tailLightColor = 'bg-red-500';
    
    switch(obs.type) {
      case ObstacleType.CAR: 
        color = 'bg-slate-700'; 
        break;
      case ObstacleType.TRUCK: 
        color = 'bg-amber-900'; 
        break;
      case ObstacleType.MOTO: 
        color = 'bg-emerald-900'; 
        break;
    }

    return { color, headlightColor, tailLightColor };
  };

  // Intro Animation: Fade in and slide up slightly
  const roadOpacity = introProgress;
  const roadTransform = `translateY(${(1 - introProgress) * 20}%) scale(${1 + (1-introProgress) * 0.1})`;

  return (
    <div 
        className={`absolute inset-0 bg-gray-900 overflow-hidden perspective-1000 ${isShadowRush ? 'saturate-150 contrast-125' : ''}`}
        style={{ opacity: roadOpacity, transform: roadTransform, transition: 'opacity 0.5s ease-out' }}
    >
      {/* Moving Road Texture */}
      <div 
        className="absolute inset-0 w-full h-[200%] bg-gray-900"
        style={{ 
          transform: `translateY(${roadOffset}%)`,
          background: 'linear-gradient(to right, #050505 0%, #1f2937 10%, #1f2937 90%, #050505 100%)'
        }}
      >
        {/* Lanes */}
        <div className="absolute inset-0 flex justify-evenly opacity-20">
          <div className="w-2 h-full border-r-4 border-dashed border-gray-600" />
          <div className="w-2 h-full border-r-4 border-dashed border-gray-600" />
          <div className="w-2 h-full border-r-4 border-dashed border-gray-600" />
        </div>
      </div>

      {/* Obstacles */}
      {obstacles.map(obs => {
        const style = getObstacleStyle(obs);
        // Tilt for Moto if changing lanes
        let rotate = '0deg';
        if (obs.type === ObstacleType.MOTO && obs.targetLane !== undefined && obs.originalLaneX !== undefined) {
             const direction = obs.x > obs.originalLaneX ? 1 : -1;
             rotate = `${direction * 15}deg`;
        }

        return (
          <div
            key={obs.id}
            className={`absolute ${style.color} rounded-sm shadow-lg transition-transform`}
            style={{
              left: `${obs.x}%`,
              top: `${obs.y}%`,
              width: `${obs.width}%`,
              height: `${obs.height}%`,
              transform: `translateX(-50%) rotate(${rotate})`,
              boxShadow: `0 10px 30px rgba(0,0,0,0.6)`
            }}
          >
             {/* Roof / Detail */}
             <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-black opacity-40 rounded-sm" />
             
             {/* Headlights (facing down/forward) */}
             <div className={`absolute bottom-0 left-1 w-2 h-6 ${style.headlightColor} blur-[4px] opacity-90 shadow-[0_15px_30px_rgba(255,255,255,0.4)]`} />
             <div className={`absolute bottom-0 right-1 w-2 h-6 ${style.headlightColor} blur-[4px] opacity-90 shadow-[0_15px_30px_rgba(255,255,255,0.4)]`} />
             
             {/* Taillights (facing up) - Faint red glow as if reflecting from ambient */}
             <div className="absolute top-0 left-1 w-2 h-1 bg-red-800 opacity-50" />
             <div className="absolute top-0 right-1 w-2 h-1 bg-red-800 opacity-50" />
          </div>
        );
      })}

      {/* The Shadow (Player) */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        
        {/* Ghost Trails for Shadow Rush */}
        {isShadowRush && (
           <>
             <div 
                className="absolute bg-cyan-500/20 rounded-full blur-sm" 
                style={{
                  left: `${playerX}%`, top: `${PLAYER_Y_POS - 4}%`,
                  width: `${PLAYER_WIDTH}%`, height: `${PLAYER_HEIGHT}%`,
                  transform: 'translate(-50%, -50%) scale(0.9)',
                }}
             />
             <div 
                className="absolute bg-fuchsia-500/20 rounded-full blur-sm" 
                style={{
                  left: `${playerX}%`, top: `${PLAYER_Y_POS - 8}%`,
                  width: `${PLAYER_WIDTH}%`, height: `${PLAYER_HEIGHT}%`,
                  transform: 'translate(-50%, -50%) scale(0.8)',
                }}
             />
           </>
        )}

        {/* Main Shadow Body */}
        <div
            className={`absolute bg-black rounded-full blur-md transition-all duration-75`}
            style={{
            left: `${playerX}%`,
            top: `${PLAYER_Y_POS}%`,
            width: `${PLAYER_WIDTH}%`,
            height: `${PLAYER_HEIGHT}%`,
            transform: 'translate(-50%, -50%)',
            opacity: 0.9,
            boxShadow: isShadowRush ? '0 0 30px 10px rgba(6, 182, 212, 0.5)' : 'none'
            }}
        >
            {/* Core of shadow */}
            <div className="w-full h-full bg-black rounded-full opacity-95 scale-75" />
        </div>
      </div>

      {/* Pop Texts (Floating UI on road) */}
      {popTexts.map(pt => (
        <div
          key={pt.id}
          className={`absolute pointer-events-none font-black text-center whitespace-nowrap animate-pop z-40 text-glow`}
          style={{
            left: `${pt.x}%`,
            top: `${pt.y}%`,
            color: pt.color,
            fontSize: 'clamp(1.5rem, 4vw, 3rem)',
            transform: 'translateX(-50%)',
            fontFamily: "'Black Ops One', cursive"
          }}
        >
          <div className="uppercase tracking-tighter" style={{ textShadow: '4px 4px 0px rgba(0,0,0,1)' }}>{pt.text}</div>
          {pt.subText && (
            <div className="text-white text-xs md:text-sm uppercase tracking-widest mt-1 bg-black/80 px-3 py-1 inline-block border border-white/20 transform -skew-x-12 shadow-lg">{pt.subText}</div>
          )}
        </div>
      ))}
    </div>
  );
};