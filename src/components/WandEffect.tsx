import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Sparkle {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
}

interface WandEffectProps {
  isActive: boolean;
}

export const WandEffect: React.FC<WandEffectProps> = ({ isActive }) => {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    if (!isActive) {
      setSparkles([]);
      return;
    }

    const handleMouseMove = (e: PointerEvent) => {
      // Create a new magic sparkle occasionally on mouse move
      if (Math.random() > 0.4) {
        const colors = ['#FDE047', '#38BDF8', '#D946EF', '#A855F7', '#ec4899'];
        const newSparkle: Sparkle = {
          id: `${Date.now()}-${Math.random()}`,
          x: e.clientX,
          y: e.clientY,
          size: Math.random() * 24 + 10,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 180,
        };

        setSparkles(prev => [...prev.slice(-35), newSparkle]); // keep max 35 particles
      }
    };

    const handleClick = (e: PointerEvent) => {
      // Generate explosion of magic sparkles on click
      const colors = ['#FDE047', '#38BDF8', '#D946EF', '#A855F7', '#34d399', '#fbbf24'];
      const newSparkles: Sparkle[] = [];
      for (let i = 0; i < 15; i++) {
        const angle = (Math.PI * 2 / 15) * i;
        const dist = Math.random() * 60 + 20;
        newSparkles.push({
          id: `click-${Date.now()}-${i}`,
          x: e.clientX + Math.cos(angle) * dist,
          y: e.clientY + Math.sin(angle) * dist,
          size: Math.random() * 30 + 15,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
        });
      }
      setSparkles(prev => [...prev.slice(-40), ...newSparkles]);
    };

    window.addEventListener('pointermove', handleMouseMove);
    window.addEventListener('pointerdown', handleClick);

    return () => {
      window.removeEventListener('pointermove', handleMouseMove);
      window.removeEventListener('pointerdown', handleClick);
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {sparkles.map(sparkle => (
          <motion.div
            key={sparkle.id}
            initial={{ opacity: 0.9, scale: 0.2, rotate: sparkle.rotation }}
            animate={{
              opacity: 0,
              scale: 1.5,
              rotate: sparkle.rotation + 180,
              y: sparkle.y - 30 + (Math.random() - 0.5) * 40,
              x: sparkle.x + (Math.random() - 0.5) * 40,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 font-serif select-none drop-shadow-[0_0_10px_currentColor]"
            style={{
              left: sparkle.x,
              top: sparkle.y,
              color: sparkle.color,
              fontSize: `${sparkle.size}px`,
            }}
          >
            ✦
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};