import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '../utils/audio';

interface SigilDrawingProps {
  isActive: boolean;
  onSigilCompleted: (sigilType: string) => void;
}

const SIGIL_TYPES = [
  { id: 'protection', symbol: '⛊', name: 'Sceau de Protection', color: '#10b981' },
  { id: 'fire', symbol: '🔥', name: 'Sceau du Feu Éternel', color: '#ef4444' },
  { id: 'water', symbol: '💧', name: 'Sceau des Eaux Profondes', color: '#3b82f6' },
  { id: 'earth', symbol: '⛧', name: 'Sceau de la Terre Mère', color: '#a16207' },
  { id: 'air', symbol: '🌪️', name: 'Sceau du Souffle Céleste', color: '#06b6d4' },
  { id: 'spirit', symbol: '🕊️', name: 'Sceau de l\'Esprit Libre', color: '#a855f7' }
];

interface Sigil {
  id: string;
  path: { x: number; y: number }[];
  type: typeof SIGIL_TYPES[0];
  createdAt: number;
}

export const SigilDrawing: React.FC<SigilDrawingProps> = ({
  isActive,
  onSigilCompleted,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);
  const [sigils, setSigils] = useState<Sigil[]>([]);

  useEffect(() => {
    if (!isActive) {
      // Clear sigils when deactivated
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setSigils([]);
      setCurrentPath([]);
      setIsDrawing(false);
    }
  }, [isActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }, []);

  useEffect(() => {
    const drawAll = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw existing sigils
      sigils.forEach(sigil => {
        const age = Date.now() - sigil.createdAt;
        const opacity = Math.max(0, 1 - age / 5000); // fade over 5 seconds

        if (opacity <= 0) return;

        ctx.strokeStyle = sigil.type.color + Math.floor(opacity * 255).toString(16).padStart(2, '0');
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4;
        ctx.shadowBlur = 15;
        ctx.shadowColor = sigil.type.color;

        ctx.beginPath();
        if (sigil.path.length > 0) {
          ctx.moveTo(sigil.path[0].x, sigil.path[0].y);
          for (let i = 1; i < sigil.path.length; i++) {
            ctx.lineTo(sigil.path[i].x, sigil.path[i].y);
          }
        }
        ctx.stroke();

        // Draw symbol in middle
        if (sigil.path.length > 5) {
          const mid = sigil.path[Math.floor(sigil.path.length / 2)];
          ctx.font = '40px serif';
          ctx.fillText(sigil.type.symbol, mid.x - 20, mid.y + 15);
        }
      });

      // Draw current path
      if (currentPath.length > 0) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4;
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#fbbf24';

        ctx.beginPath();
        ctx.moveTo(currentPath[0].x, currentPath[0].y);
        for (let i = 1; i < currentPath.length; i++) {
          ctx.lineTo(currentPath[i].x, currentPath[i].y);
        }
        ctx.stroke();
      }
    };

    let animationId: number;
    const animate = () => {
      drawAll();
      animationId = requestAnimationFrame(animate);
    };
    animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [sigils, currentPath]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isActive) return;
    setIsDrawing(true);
    setCurrentPath([{ x: e.clientX, y: e.clientY }]);
    audioManager.playWandSparkle();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isActive || !isDrawing) return;
    setCurrentPath(prev => [...prev, { x: e.clientX, y: e.clientY }]);
  };

  const handleMouseUp = () => {
    if (!isActive || !isDrawing) return;
    setIsDrawing(false);

    if (currentPath.length > 10) {
      // Random sigil type
      const type = SIGIL_TYPES[Math.floor(Math.random() * SIGIL_TYPES.length)];
      const newSigil: Sigil = {
        id: `sigil-${Date.now()}`,
        path: [...currentPath],
        type,
        createdAt: Date.now()
      };
      setSigils(prev => [...prev, newSigil]);
      audioManager.playSpellCast();
      onSigilCompleted(type.name);
    }
    setCurrentPath([]);
  };

  if (!isActive) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-auto cursor-crosshair"
      />

      <AnimatePresence>
        {currentPath.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-slate-950/90 border border-amber-500/50 text-amber-200 text-sm font-serif italic shadow-2xl shadow-amber-500/30 pointer-events-none"
          >
            ✦ Tracez un sigil dans l'air avec votre baguette ✦
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-4 right-4 px-3 py-2 rounded-xl bg-slate-950/80 border border-amber-500/30 text-amber-200 text-[10px] font-sans pointer-events-none">
        Cliquez et maintenez pour dessiner
      </div>
    </div>
  );
};