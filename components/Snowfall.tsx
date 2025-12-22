
import React, { useEffect, useState } from 'react';

const Snowfall: React.FC = () => {
  const [flakes, setFlakes] = useState<Array<{ id: number; left: string; animation: string; size: string; opacity: number }>>([]);

  useEffect(() => {
    // Generate flakes with random properties
    const count = 75; // Increased count
    const newFlakes = Array.from({ length: count }).map((_, i) => {
      const duration = Math.random() * 15 + 10; // 10-25s duration
      const delay = Math.random() * -20; 
      const size = Math.random() * 4 + 2; // 2-6px size
      const drift = Math.random() * 100 - 50; // Random horizontal drift
      const opacity = Math.random() * 0.5 + 0.3;
      
      return {
        id: i,
        left: `${Math.random() * 100}%`,
        animation: `snowfall ${duration}s linear ${delay}s infinite`,
        size: `${size}px`,
        drift,
        opacity
      };
    });
    setFlakes(newFlakes);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[40] overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes snowfall {
          0% {
            transform: translate3d(0, -20px, 0);
          }
          100% {
            transform: translate3d(var(--drift, 20px), 110vh, 0);
          }
        }
      `}</style>
      {flakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute bg-white rounded-full"
          style={{
            left: flake.left,
            top: '-20px',
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animation: flake.animation,
            // @ts-ignore
            '--drift': `${flake.drift}px`, 
            boxShadow: '0 0 4px rgba(255,255,255,0.8)'
          }}
        />
      ))}
    </div>
  );
};

export default Snowfall;
