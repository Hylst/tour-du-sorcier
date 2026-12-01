import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '../utils/audio';

interface FamiliarCompanionProps {
  name: string;
  isActive: boolean;
  onToggle: () => void;
}

export const FamiliarCompanion: React.FC<FamiliarCompanionProps> = ({
  name,
  isActive,
  onToggle,
}) => {
  const [position, setPosition] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [isHovering, setIsHovering] = useState(false);
  const [mood, setMood] = useState<'calme' | 'joueur' | 'sage'>('calme');
  const [showSpeech, setShowSpeech] = useState<string>('');

  useEffect(() => {
    if (!isActive) return;
    let animationFrame: number;
    let targetX = position.x;
    let targetY = position.y;

    const handleMouseMove = (e: MouseEvent) => {
      // Follow the cursor with a delay/lag for a natural feel
      targetX = e.clientX - 30;
      targetY = e.clientY - 80;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      setPosition(prev => ({
        x: prev.x + (targetX - prev.x) * 0.05,
        y: prev.y + (targetY - prev.y) * 0.05
      }));
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrame);
    };
  }, [isActive, position.x, position.y]);

  // Random mood changes
  useEffect(() => {
    if (!isActive) return;
    const moods: Array<'calme' | 'joueur' | 'sage'> = ['calme', 'joueur', 'sage'];
    const interval = setInterval(() => {
      setMood(moods[Math.floor(Math.random() * moods.length)]);
    }, 8000);
    return () => clearInterval(interval);
  }, [isActive]);

  // Random familiar sounds / hoots
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        audioManager.playBubble();
        const sayings = [
          'Houuu houuu...',
          '*cligne des yeux*',
          '⭐ *contemple les étoiles*',
          '*penne ses plumes*',
          'Un mystère se trame...',
          '*incline la tête*'
        ];
        setShowSpeech(sayings[Math.floor(Math.random() * sayings.length)]);
        setTimeout(() => setShowSpeech(''), 2500);
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div
      className="fixed pointer-events-none z-40"
      style={{ left: position.x, top: position.y }}
    >
      <AnimatePresence>
        {showSpeech && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-500/50 text-amber-200 text-[11px] font-serif italic shadow-lg shadow-amber-500/30"
          >
            {showSpeech}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-slate-950/90 border-r border-b border-amber-500/50 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={{
          y: [0, -10, 0],
          rotate: [0, 3, -3, 0],
          scale: mood === 'joueur' ? [1, 1.1, 1] : 1
        }}
        transition={{
          duration: mood === 'joueur' ? 1.5 : 3,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={onToggle}
        className="text-6xl filter drop-shadow-[0_0_20px_rgba(168,85,247,0.8)] cursor-pointer pointer-events-auto"
        title={`${name} - votre familier`}
      >
        🦉
      </motion.div>

      {/* Mood indicator */}
      <motion.div
        animate={{ scale: isHovering ? 1.3 : 1, opacity: isHovering ? 1 : 0.6 }}
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs font-serif text-amber-300 whitespace-nowrap"
      >
        {name}
      </motion.div>

      {/* Magical aura */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-amber-400/20 blur-xl pointer-events-none"
      />
    </div>
  );
};