import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '../utils/audio';

interface SigilDrawingProps {
  isActive: boolean;
  onDeactivate: () => void;
}

const SIGIL_TYPES = [
  { id: 'protection', symbol: '⛊', name: 'Sceau de Protection', color: '#10b981' },
  { id: 'fire', symbol: '🔥', name: 'Sceau du Feu Éternel', color: '#ef4444' },
  { id: 'water', symbol: '💧', name: 'Sceau des Eaux Profondes', color: '#3b82f6' },
  { id: 'earth', symbol: '⛧', name: 'Sceau de la Terre Mère', color: '#a16207' },
  { id: 'air', symbol: '🌪️', name: 'Sceau du Souffle Céleste', color: '#06b6d4' },
  { id: 'spirit', symbol: '🕊️', name: 'Sceau de l\'Esprit Libre', color: '#a855f7' }
];

const MIN_STROKE_LENGTH = 110;

interface Sigil {
  id: string;
  path: { x: number; y: number }[];
  type: typeof SIGIL_TYPES[0];
  createdAt: number;
}

const strokeLength = (path: { x: number; y: number }[]): number =>
  path.reduce((total, point, index) => {
    if (index === 0) return total;
    const previous = path[index - 1];
    return total + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0);

export const SigilDrawing: React.FC<SigilDrawingProps> = ({
  isActive,
  onDeactivate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const pathRef = useRef<{ x: number; y: number }[]>([]);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);
  const [sigils, setSigils] = useState<Sigil[]>([]);

  useEffect(() => {
    if (!isActive) {
      setSigils([]);
      setCurrentPath([]);
      pathRef.current = [];
      isDrawingRef.current = false;
    }
  }, [isActive]);

  // Le canvas est monté seulement quand la baguette est active : on le dimensionne ici.
  useLayoutEffect(() => {
    if (!isActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;
    let animationId: number;

    const drawAll = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      sigils.forEach(sigil => {
        const age = Date.now() - sigil.createdAt;
        const opacity = Math.max(0, 1 - age / 5000);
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

        if (sigil.path.length > 5) {
          const mid = sigil.path[Math.floor(sigil.path.length / 2)];
          ctx.font = '40px serif';
          ctx.fillText(sigil.type.symbol, mid.x - 20, mid.y + 15);
        }
      });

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

      ctx.shadowBlur = 0;
      animationId = requestAnimationFrame(drawAll);
    };

    animationId = requestAnimationFrame(drawAll);
    return () => cancelAnimationFrame(animationId);
  }, [isActive, sigils, currentPath]);

  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isActive) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    isDrawingRef.current = true;
    const point = pointFromEvent(event);
    pathRef.current = [point];
    setCurrentPath([point]);
    audioManager.playWandSparkle();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isActive || !isDrawingRef.current) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    pathRef.current = [...pathRef.current, point];
    setCurrentPath(pathRef.current);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const path = pathRef.current;
    pathRef.current = [];

    if (path.length > 2 && strokeLength(path) >= MIN_STROKE_LENGTH) {
      const type = SIGIL_TYPES[Math.floor(Math.random() * SIGIL_TYPES.length)];
      const newSigil: Sigil = {
        id: `sigil-${Date.now()}`,
        path,
        type,
        createdAt: Date.now()
      };
      setSigils(prev => [...prev.filter(sigil => Date.now() - sigil.createdAt < 6000).slice(-7), newSigil]);
      audioManager.playSpellCast();
    }

    setCurrentPath([]);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishStroke();
  };

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-30 pointer-events-none">
      <div
        role="region"
        aria-label="Atelier de sigils"
        className="absolute inset-x-0 top-24 bottom-20 md:top-28 md:bottom-24"
      >
        <canvas
          ref={canvasRef}
          aria-label="Zone de tracé des sigils"
          className="absolute inset-0 w-full h-full pointer-events-auto cursor-crosshair touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />

        <div className="absolute bottom-36 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none">
          <button
            type="button"
            onClick={onDeactivate}
            className="pointer-events-auto min-h-11 px-4 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 text-amber-200 border border-amber-500/50 text-sm font-sans font-bold shadow-lg shadow-amber-500/20 transition"
          >
            Ranger la baguette
          </button>

          <AnimatePresence>
            {currentPath.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-4 py-2 rounded-xl bg-slate-950/90 border border-amber-500/50 text-amber-200 text-sm font-serif italic shadow-2xl shadow-amber-500/30 text-center"
              >
                ✦ Tracez un sigil dans l'air avec votre baguette ✦
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-2 rounded-xl bg-slate-950/80 border border-amber-500/30 text-amber-200 text-[10px] font-sans pointer-events-none text-center hidden sm:block">
          Tracez avec le doigt ou la souris, puis relâchez
        </div>
      </div>
    </div>
  );
};
