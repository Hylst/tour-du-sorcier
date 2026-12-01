import React from 'react';
import { motion } from 'framer-motion';
import { CONSTELLATIONS } from '../data/esotericData';

export const AstralWindow: React.FC = () => {
  return (
    <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-48 md:w-64 h-72 md:h-96 rounded-[120px_120px_0_0] bg-gradient-to-b from-indigo-900 via-slate-900 to-slate-950 border-4 border-indigo-950 shadow-[0_0_80px_rgba(79,70,229,0.3)] flex flex-col items-center justify-start p-4 overflow-hidden group cursor-pointer">
      {/* Window frame details */}
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-sky-400/10 to-white/10 opacity-60 group-hover:opacity-100 transition-opacity animate-pulse" />
      <div className="w-1 h-full bg-indigo-950/80 absolute top-0 left-1/2 -translate-x-1/2 shadow-2xl" />
      <div className="w-full h-1 bg-indigo-950/80 absolute top-1/3 left-0 shadow-2xl" />

      {/* Animated Stars Background */}
      <div className="absolute inset-0">
        {[...Array(60)].map((_, i) => {
          const size = Math.random() * 2 + 0.5;
          const animDuration = 2 + Math.random() * 3;
          return (
            <motion.div
              key={`star-${i}`}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: animDuration, repeat: Infinity, delay: Math.random() * 2 }}
              className="absolute rounded-full bg-white"
              style={{
                width: size,
                height: size,
                top: `${Math.random() * 80}%`,
                left: `${Math.random() * 100}%`,
                filter: `blur(${Math.random() * 1}px)`
              }}
            />
          );
        })}
      </div>

      {/* Constellations */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {CONSTELLATIONS.map((constellation, idx) => {
          const rotation = idx * 120;
          return (
            <g key={constellation.id} transform={`rotate(${rotation} 50 50)`}>
              {/* Lines connecting stars */}
              {constellation.lines.map(([i, j], lineIdx) => {
                const star1 = constellation.stars[i];
                const star2 = constellation.stars[j];
                if (!star1 || !star2) return null;
                return (
                  <motion.line
                    key={`line-${idx}-${lineIdx}`}
                    animate={{
                      opacity: [0.3, 0.8, 0.3],
                      strokeWidth: [0.5, 1.2, 0.5]
                    }}
                    transition={{ duration: 4, repeat: Infinity, delay: lineIdx * 0.2 }}
                    x1={`${star1.x}%`}
                    y1={`${star1.y}%`}
                    x2={`${star2.x}%`}
                    y2={`${star2.y}%`}
                    stroke="#fde047"
                    strokeWidth={0.8}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Stars */}
              {constellation.stars.map((star, starIdx) => (
                <motion.circle
                  key={`star-${idx}-${starIdx}`}
                  animate={{
                    r: [star.brightness * 1.5, star.brightness * 2.5, star.brightness * 1.5],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ duration: 3 + starIdx, repeat: Infinity, delay: starIdx * 0.3 }}
                  cx={`${star.x}%`}
                  cy={`${star.y}%`}
                  r={star.brightness * 2}
                  fill="#fef08a"
                  filter="url(#glow)"
                />
              ))}
            </g>
          );
        })}
        {/* Glow filter */}
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.8" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* Animated Moon */}
      <motion.div
        animate={{ y: [0, -8, 0], rotate: 360 }}
        transition={{ y: { duration: 8, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 180, repeat: Infinity, ease: "linear" } }}
        className="w-16 md:w-20 h-16 md:h-20 rounded-full bg-gradient-to-tr from-amber-200 via-yellow-100 to-amber-400 shadow-[0_0_50px_#fef08a,inset_-10px_-10px_20px_rgba(0,0,0,0.3)] mt-6 opacity-95 z-10"
      />

      {/* Shooting stars */}
      {[...Array(2)].map((_, i) => (
        <motion.div
          key={`shooting-${i}`}
          initial={{ x: -20, y: 10, opacity: 0 }}
          animate={{
            x: [0, 200],
            y: [10, 60],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 3 + Math.random() * 2,
            ease: 'easeOut'
          }}
          className="absolute w-px h-px bg-white z-20"
          style={{
            boxShadow: '0 0 4px 2px white, -20px 0 0 -1px white'
          }}
        />
      ))}

      <span className="absolute bottom-4 text-xs font-serif text-indigo-300/80 tracking-widest uppercase z-10">
        Aethelgard
      </span>
    </div>
  );
};