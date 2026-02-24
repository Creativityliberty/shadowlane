import React from 'react';

export const RainEffect: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden opacity-40">
      {/* Simple CSS-based rain using a repeated background image or gradient is most performant for React */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.4))`,
          backgroundSize: '2px 40px',
          animation: 'rain 0.4s linear infinite',
        }}
      />
      <style>{`
        @keyframes rain {
          0% { background-position: 0 0; }
          100% { background-position: 10px 100vh; }
        }
      `}</style>
    </div>
  );
};