import React, { useEffect, useRef } from 'react';

interface CauldronSmokeProps {
  activePotionColor?: string;
  isActive: boolean;
}

interface SmokeParticle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

export const CauldronSmoke: React.FC<CauldronSmokeProps> = ({
  activePotionColor,
  isActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: SmokeParticle[] = [];
    const maxParticles = 50;

    const getColor = () => {
      if (!activePotionColor || activePotionColor === 'rgba(168, 85, 247, 0.7)') {
        return ['180, 100, 240', '150, 80, 220', '200, 120, 255'];
      }
      // Parse color from glowColor if provided
      return ['180, 100, 240', '150, 80, 220', '200, 120, 255'];
    };

    const colors = getColor();

    const spawnParticle = () => {
      if (particles.length >= maxParticles) return;

      // Position near cauldron (bottom left area, roughly 14% from left, 16% from bottom)
      const cauldronX = width * 0.14 + (Math.random() - 0.5) * 80;
      const cauldronY = height * 0.84;

      particles.push({
        x: cauldronX,
        y: cauldronY,
        size: Math.random() * 20 + 10,
        speedX: (Math.random() - 0.5) * 0.8,
        speedY: -Math.random() * 1.2 - 0.5,
        life: 0,
        maxLife: Math.random() * 200 + 150,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        opacity: 0.6
      });
    };

    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      if (isActive && Math.random() > 0.7) {
        spawnParticle();
      }

      particles.forEach((p, idx) => {
        p.life++;
        p.x += p.speedX + Math.sin(p.life * 0.03) * 0.5; // Spiral motion
        p.y += p.speedY;
        p.size += 0.08;
        p.rotation += p.rotationSpeed;

        // Fade in and out
        if (p.life < 30) {
          p.opacity = (p.life / 30) * 0.4;
        } else if (p.life > p.maxLife - 50) {
          p.opacity = ((p.maxLife - p.life) / 50) * 0.4;
        } else {
          p.opacity = 0.4;
        }

        if (p.life >= p.maxLife || p.y < 0) {
          particles.splice(idx, 1);
          return;
        }

        // Draw smoke puff
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;

        const colorIdx = Math.floor((p.life / p.maxLife) * colors.length);
        const color = colors[Math.min(colorIdx, colors.length - 1)];

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
        gradient.addColorStop(0, `rgba(${color}, 0.6)`);
        gradient.addColorStop(0.5, `rgba(${color}, 0.3)`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [activePotionColor, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-[15] mix-blend-screen"
    />
  );
};