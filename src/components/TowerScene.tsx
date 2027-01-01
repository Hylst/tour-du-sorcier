import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Ingredient, PotionRecipe, SPELL_BOOKS } from '../data/fantasyData';
import { audioManager } from '../utils/audio';

interface TowerSceneProps {
  onOpenBook: (bookId: string) => void;
  onOpenIngredients: () => void;
  onConsultCrystal: () => void;
  cauldronIngredients: Ingredient[];
  onFinishBrew: (recipe: PotionRecipe) => void;
  activePotion: PotionRecipe | null;
  recipes: PotionRecipe[];
  onToggleWand: () => void;
  isWandActive: boolean;
  onOpenEntities: () => void;
}

export const TowerScene: React.FC<TowerSceneProps> = ({
  onOpenBook,
  onOpenIngredients,
  onConsultCrystal,
  cauldronIngredients,
  onFinishBrew,
  activePotion,
  recipes,
  onToggleWand,
  isWandActive,
  onOpenEntities,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showingLightning, setShowingLightning] = useState<number>(0);
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 639px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setCompact(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Check if current Cauldron Ingredients match any recipe
  useEffect(() => {
    if (cauldronIngredients.length === 3) {
      const ingredientIds = [...cauldronIngredients].map(i => i.id).sort();
      const matchedRecipe = recipes.find(recipe => {
        if (!recipe.unlocked) return false;
        const recipeIds = [...recipe.ingredients].sort();
        return JSON.stringify(ingredientIds) === JSON.stringify(recipeIds);
      });

      const timer = setTimeout(() => {
        if (matchedRecipe) {
          audioManager.playSuccessFanfare();
          setShowingLightning(2);
          onFinishBrew(matchedRecipe);
          setTimeout(() => setShowingLightning(0), 2000);
        } else {
          audioManager.playSplash();
          onFinishBrew({
            id: `concoction-${Date.now()}`,
            name: "Décoction Mystérieuse Inconnue",
            ingredients: [],
            resultColor: 'linear-gradient(180deg, #D946EF, #38BDF8)',
            glowColor: 'rgba(217, 70, 239, 0.9)',
            description: "Un assemblage expérimental imprévu aux reflets prismatiques.",
            effect: "Génère un nuage de brume énigmatique dans toute la pièce !",
            icon: '🌟',
            unlocked: true,
          });
        }
      }, 1200);

      return () => clearTimeout(timer);
    }
  }, [cauldronIngredients, onFinishBrew, recipes]);

  // Magical Canvas Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId: number;
    let width = (canvas.width = canvas.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.clientHeight || window.innerHeight);

    const getGlowHue = () => {
      if (!activePotion) return { min: 200, max: 260 };
      if (activePotion.id.includes('fire')) return { min: 10, max: 40 };
      if (activePotion.id.includes('wisdom')) return { min: 140, max: 180 };
      if (activePotion.id.includes('levitation')) return { min: 190, max: 290 };
      return { min: 270, max: 320 };
    };

    class MagicalParticle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      hue: number;
      life: number;
      maxLife: number;
      shimmerSpeed: number;
      starShape: boolean;

      constructor() {
        const hues = getGlowHue();
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 3 + 1.5;
        this.speedX = (Math.random() - 0.5) * 0.7;
        this.speedY = (Math.random() - 0.5) * 0.7 - 0.2;
        this.opacity = Math.random() * 0.6 + 0.2;
        this.hue = Math.random() * (hues.max - hues.min) + hues.min;
        this.life = Math.random() * 250 + 100;
        this.maxLife = this.life;
        this.shimmerSpeed = Math.random() * 0.05 + 0.02;
        this.starShape = Math.random() > 0.85;
      }

      reset() {
        const hues = getGlowHue();
        this.x = Math.random() * width;
        this.y = height + 10;
        this.size = Math.random() * 3 + 1.5;
        this.speedX = (Math.random() - 0.5) * 0.7;
        this.speedY = -Math.random() * 1.2 - 0.3;
        this.opacity = Math.random() * 0.6 + 0.2;
        this.hue = Math.random() * (hues.max - hues.min) + hues.min;
        this.life = Math.random() * 250 + 100;
        this.maxLife = this.life;
        this.shimmerSpeed = Math.random() * 0.05 + 0.02;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life--;

        this.size += Math.sin(this.life * this.shimmerSpeed) * 0.05;

        if (this.life > this.maxLife * 0.8) {
          this.opacity = ((this.maxLife - this.life) / (this.maxLife * 0.2)) * 0.8;
        } else {
          this.opacity = (this.life / (this.maxLife * 0.8)) * 0.8;
        }

        if (this.life <= 0 || this.x < 0 || this.x > width || this.y < -20) {
          this.reset();
        }
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.opacity);
        ctx.fillStyle = `hsl(${this.hue}, 90%, 65%)`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = `hsl(${this.hue}, 100%, 60%)`;

        if (this.starShape) {
          // Draw a small star shape for magical sparkles
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = this.x + Math.cos(angle) * this.size;
            const py = this.y + Math.sin(angle) * this.size;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    const particles: MagicalParticle[] = [];
    const particleCount = reducedMotion ? 0 : (width < 768 ? 60 : 140);
    for (let i = 0; i < particleCount; i++) {
      particles.push(new MagicalParticle());
    }

    function animate() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      animationId = requestAnimationFrame(animate);
    }

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
    } else {
      animate();
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.clientWidth || window.innerWidth;
      height = canvas.height = canvas.clientHeight || window.innerHeight;
      if (reducedMotion) ctx.clearRect(0, 0, width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [activePotion]);

  const getSceneBackground = () => {
    if (!activePotion) {
      return 'linear-gradient(180deg, #160d29 0%, #0d1b2a 50%, #050b14 100%)';
    }
    if (activePotion.id.includes('fire')) {
      return 'linear-gradient(180deg, #38040e 0%, #250902 50%, #050b14 100%)';
    }
    if (activePotion.id.includes('wisdom')) {
      return 'linear-gradient(180deg, #064e3b 0%, #042f2e 50%, #050b14 100%)';
    }
    return 'linear-gradient(180deg, #1e1b4b 0%, #172554 50%, #050b14 100%)';
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none transition-colors duration-1000 ease-in-out"
      style={{ background: getSceneBackground() }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" aria-hidden="true" />

      {/* Stone wall texture with mystical geometric patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#312e81_1px,transparent_1px)] [background-size:32px_32px] opacity-15 pointer-events-none" />

      {/* Esoteric runes glowing on the walls */}
      {['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ', 'ᛁ', 'ᛃ', 'ᚴ', 'ᛇ', 'ᛈ', 'ᛉ'].map((rune, idx) => (
        <motion.span
          key={idx}
          animate={{
            opacity: [0.1, 0.6, 0.1],
            textShadow: [
              '0 0 5px rgba(251, 191, 36, 0.3)',
              '0 0 20px rgba(251, 191, 36, 0.9)',
              '0 0 5px rgba(251, 191, 36, 0.3)'
            ]
          }}
          transition={{ duration: 4 + idx * 0.2, repeat: Infinity, delay: idx * 0.3 }}
          className="absolute text-amber-500/40 text-2xl md:text-3xl font-serif pointer-events-none select-none"
          style={{
            top: `${15 + (idx * 7) % 65}%`,
            left: `${5 + (idx * 11) % 85}%`,
          }}
        >
          {rune}
        </motion.span>
      ))}

      {/* Light shafts from window (volumetric god rays) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-[120%] pointer-events-none overflow-hidden mix-blend-screen">
        <motion.div
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-full bg-gradient-to-b from-indigo-300/30 via-purple-300/15 to-transparent blur-3xl"
          style={{ transform: 'translateX(-50%) skewX(-12deg)' }}
        />
        <motion.div
          animate={{ opacity: [0.05, 0.2, 0.05] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-full bg-gradient-to-b from-amber-200/20 via-yellow-100/10 to-transparent blur-3xl"
          style={{ transform: 'translateX(-50%) skewX(8deg)' }}
        />
      </div>

      {/* Mystical mist layer at floor */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 pointer-events-none">
        <motion.div
          animate={{ x: [0, 60, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-t from-fuchsia-900/20 via-purple-900/10 to-transparent blur-2xl"
        />
        <motion.div
          animate={{ x: [0, -80, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 left-1/4 w-2/3 h-full bg-gradient-to-t from-slate-900/30 via-indigo-900/20 to-transparent blur-3xl"
        />
      </div>

      {/* Lyric Esoteric Incantation Text (ghostly floating verses) */}
      <motion.div
        animate={{ opacity: [0, 0.3, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[42%] left-[48%] -translate-x-1/2 pointer-events-none"
      >
        <div className="text-center space-y-1">
          <p className="text-xs font-serif text-amber-200/50 italic tracking-wider">
            ✧ Per ignem et stellam... ✧
          </p>
          <p className="text-[10px] font-serif text-purple-200/40 italic tracking-widest">
            Aeternum mysterium revelatur
          </p>
        </div>
      </motion.div>

      <motion.div
        animate={{ opacity: [0, 0.25, 0], y: [0, -15, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
        className="absolute bottom-[40%] right-[42%] pointer-events-none"
      >
        <p className="text-[11px] font-serif text-fuchsia-200/40 italic tracking-wider">
          ⚜ Sub luna et silentium ⚜
        </p>
      </motion.div>

      {/* Lightning effect on successful brew */}
      {showingLightning > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.7, 0] }}
          transition={{ duration: 0.4, repeat: showingLightning }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-amber-200/40 via-purple-400/30 to-transparent mix-blend-screen"
        />
      )}

      {/* Atmospheric Ambient Light Orbs */}
      <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse duration-1000" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-sky-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse duration-1000 delay-500" />
      {activePotion && (
        <div
          className="absolute inset-0 opacity-20 pointer-events-none transition-opacity duration-1000 animate-pulse"
          style={{ background: `radial-gradient(circle at center, ${activePotion.glowColor}, transparent)` }}
        />
      )}

      {/* Central Arch Window with moon and magical starlight */}
      <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-48 md:w-64 h-72 md:h-96 rounded-[120px_120px_0_0] bg-gradient-to-b from-indigo-900 via-sky-900/80 to-slate-950/90 border-4 border-indigo-950 shadow-[0_0_80px_rgba(79,70,229,0.3)] flex flex-col items-center justify-start p-4 overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-sky-400/10 to-white/10 opacity-60 group-hover:opacity-100 transition-opacity animate-pulse" />
        <div className="w-1 h-full bg-indigo-950/80 absolute top-0 left-1/2 -translate-x-1/2 shadow-2xl" />
        <div className="w-full h-1 bg-indigo-950/80 absolute top-1/3 left-0 shadow-2xl" />

        {/* Animated Moon */}
        <motion.div
          animate={{ y: [0, -8, 0], rotate: 360 }}
          transition={{ y: { duration: 8, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 180, repeat: Infinity, ease: "linear" } }}
          className="w-16 md:w-20 h-16 md:h-20 rounded-full bg-gradient-to-tr from-amber-200 via-yellow-100 to-amber-400 shadow-[0_0_50px_#fef08a,inset_-10px_-10px_20px_rgba(0,0,0,0.3)] mt-6 opacity-95"
        />
        {/* Twinkling stars around the moon */}
        {[...Array(8)].map((_, i) => {
          const positions = [
            { top: '20%', left: '15%' },
            { top: '30%', left: '80%' },
            { top: '15%', left: '70%' },
            { top: '45%', left: '20%' },
            { top: '25%', right: '10%' },
            { top: '50%', left: '75%' },
            { top: '10%', left: '40%' },
            { top: '40%', right: '25%' }
          ];
          return (
            <motion.div
              key={i}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 2 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
              className="absolute text-white text-xs"
              style={positions[i]}
            >
              ✦
            </motion.div>
          );
        })}

        <span className="absolute bottom-4 text-xs font-serif text-indigo-300/80 tracking-widest uppercase">
          Aethelgard
        </span>
      </div>

      {/* Dimensional Portal / Bestiaire Access (Top Right) */}
      <motion.button
        type="button"
        aria-label="Ouvrir le bestiaire céleste"
        onClick={() => {
          audioManager.playWandSparkle();
          onOpenEntities();
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="hidden md:flex absolute top-[14%] right-[6%] w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-tr from-rose-600 via-purple-700 to-indigo-800 flex items-center justify-center text-4xl md:text-5xl shadow-[0_0_60px_rgba(244,63,94,0.6)] border-2 border-rose-300/40 group overflow-hidden"
        title="Ouvrir le Bestiaire Céleste"
      >
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ rotate: { duration: 8, repeat: Infinity, ease: 'linear' }, scale: { duration: 3, repeat: Infinity } }}
          className="absolute inset-1 rounded-full bg-gradient-to-tr from-purple-500/40 via-rose-500/40 to-indigo-500/40 blur-sm"
        />
        <span className="relative z-10 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] group-hover:scale-125 transition-transform">
          ⚔️
        </span>
        <span className="absolute -bottom-7 text-[9px] font-bold text-rose-300 uppercase tracking-widest whitespace-nowrap font-sans opacity-0 group-hover:opacity-100 transition">
          Bestiaire
        </span>
      </motion.button>

      {/* Floating Spell Books */}
      {SPELL_BOOKS.map((book, idx) => {
        const positions = compact
          ? [
              { top: '14%', left: '8%', rotate: -6 },
              { top: '14%', right: '8%', rotate: 6 },
              { top: '34%', left: '8%', rotate: 4 },
              { top: '34%', right: '8%', rotate: -4 },
            ]
          : [
              { top: '22%', left: '16%', rotate: -8 },
              { top: '32%', right: '18%', rotate: 12 },
              { top: '50%', left: '22%', rotate: 6 },
              { top: '56%', right: '28%', rotate: -10 },
            ];
        const pos = positions[idx] || positions[0];

        return (
          <motion.button
            key={book.id}
            type="button"
            aria-label={`Ouvrir le ${book.title}, ${book.subtitle}`}
            initial={{ y: 0, rotate: pos.rotate }}
            animate={{
              y: [-15, 15, -15],
              rotate: [pos.rotate, pos.rotate + 4, pos.rotate],
            }}
            transition={{
              duration: 6 + idx * 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            whileHover={{
              scale: 1.25,
              rotate: 0,
              zIndex: 30,
              boxShadow: '0 0 50px rgba(251, 191, 36, 0.8)',
            }}
            onClick={() => {
              audioManager.playPageTurn();
              onOpenBook(book.id);
            }}
            className={`absolute ${compact ? 'w-16 h-24 p-2 border-l-4' : 'w-20 md:w-24 h-28 md:h-32 p-3 border-l-8'} rounded-r-xl bg-gradient-to-br ${book.color} border-amber-500/80 shadow-[0_20px_40px_rgba(0,0,0,0.8)] cursor-pointer flex flex-col items-center justify-between text-center transition-all border border-r-amber-500/40 border-y-amber-500/40`}
            style={{ top: pos.top, left: pos.left, right: pos.right }}
            title={`Ouvrir le ${book.title}, ${book.subtitle}`}
          >
            <div className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition rounded-r-xl" />
            <div className={`w-full ${compact ? 'text-[8px] tracking-[0.02em]' : 'text-[9px] sm:text-xs tracking-[0.08em] sm:tracking-widest'} font-bold text-amber-300/70 uppercase font-serif whitespace-nowrap`}>
              {book.subtitle.split(':')[0]}
            </div>
            <div className="text-2xl md:text-3xl filter drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]">
              {book.coverSymbol}
            </div>
            <div className="w-2/3 h-1 bg-amber-400/40 rounded-full" />
          </motion.button>
        );
      })}

      {/* Enchanted Cauldron Area */}
      <div className="absolute bottom-[20%] md:bottom-[24%] left-[8%] md:left-[14%] flex flex-col items-center">
        <div className="relative w-40 md:w-48 h-32 md:h-40 cursor-pointer group" aria-hidden="true" onClick={onOpenIngredients}>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -120 - Math.random() * 80],
                x: [0, (Math.random() - 0.5) * 60],
                scale: [1, 1.8, 0.5],
                opacity: [0.8, 0.9, 0],
              }}
              transition={{
                duration: 2.5 + Math.random() * 2,
                repeat: Infinity,
                delay: i * 0.5,
                ease: 'easeOut',
              }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center filter drop-shadow-[0_0_12px_rgba(217,70,239,0.9)]"
              style={{
                background: activePotion ? activePotion.glowColor : 'rgba(168, 85, 247, 0.7)',
                border: '1px solid rgba(255,255,255,0.6)',
              }}
            >
              <div className="w-1.5 h-1.5 bg-white/80 rounded-full absolute top-1 left-1" />
            </motion.div>
          ))}

          <div className="absolute bottom-24 left-0 w-full h-8 rounded-[50%] bg-gradient-to-r from-stone-700 via-stone-500 to-stone-800 border-2 border-stone-400/50 z-20 shadow-[0_10px_20px_rgba(0,0,0,0.9)] flex items-center justify-center overflow-hidden">
            <div
              className="w-11/12 h-5 rounded-[50%] animate-pulse transition-all duration-700 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]"
              style={{ background: activePotion ? activePotion.resultColor : 'linear-gradient(180deg, #c084fc, #7e22ce)' }}
            />
          </div>

          <div className="absolute bottom-4 left-2 w-[calc(100%-16px)] h-24 rounded-[0_0_50%_50%/0_0_70%_70%] bg-gradient-to-r from-stone-900 via-stone-800 to-stone-950 border-b-4 border-stone-700 shadow-[0_20px_50px_rgba(0,0,0,0.9)] z-10 flex items-center justify-center">
            <span className="text-2xl opacity-40 text-amber-500 font-serif select-none pointer-events-none mt-2 font-bold">
              ⚗️
            </span>
          </div>

          <div className="absolute bottom-0 left-6 w-5 h-6 bg-stone-900 rounded-[0_0_8px_8px] transform rotate-12 shadow-lg" />
          <div className="absolute bottom-0 right-6 w-5 h-6 bg-stone-900 rounded-[0_0_8px_8px] transform -rotate-12 shadow-lg" />

          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 rounded-full blur-md animate-pulse opacity-80" />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            audioManager.playPageTurn();
            onOpenIngredients();
          }}
          className="mt-2 min-h-11 max-w-[36vw] px-2 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-sans font-bold text-[10px] sm:text-xs tracking-wide text-center leading-tight shadow-lg shadow-purple-600/30 border border-purple-400/40 flex items-center space-x-2"
        >
          <span>Ajouter des ingrédients</span>
        </motion.button>
      </div>

      {/* Crystal Ball Area */}
      <div className="absolute bottom-[22%] md:bottom-[26%] right-[10%] md:right-[16%] flex flex-col items-center">
        <div className="relative flex flex-col items-center cursor-pointer group" aria-hidden="true" onClick={onConsultCrystal}>
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 180, 360] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-2 w-36 h-36 rounded-full bg-gradient-to-tr from-sky-400/30 via-indigo-500/30 to-purple-500/30 blur-xl group-hover:blur-2xl transition-all"
          />

          <motion.div
            whileHover={{ scale: 1.1, y: -5 }}
            className="relative w-28 md:w-32 h-28 md:h-32 rounded-full bg-gradient-to-tr from-sky-300 via-indigo-300 to-blue-500 p-0.5 shadow-[0_0_60px_rgba(56,189,248,0.7),inset_0_0_40px_rgba(255,255,255,0.8)] flex items-center justify-center overflow-hidden border border-white/60 z-20"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.9),transparent_60%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/60 via-transparent to-transparent opacity-80" />
            
            <motion.div
              animate={{ rotate: 360, scale: [0.8, 1.2, 0.8] }}
              transition={{ rotate: { duration: 10, repeat: Infinity, ease: 'linear' }, scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }}
              className="w-16 h-16 rounded-full bg-gradient-to-tr from-sky-200 via-purple-300 to-amber-200 opacity-60 blur-md"
            />

            <span className="absolute text-3xl opacity-80 filter drop-shadow-[0_0_10px_#fff]">
              👁️
            </span>
          </motion.div>

          <div className="w-24 h-8 bg-gradient-to-r from-amber-800 via-amber-600 to-amber-900 rounded-[0_0_20px_20px] border-b-4 border-amber-500 shadow-2xl -mt-2 z-10 flex items-center justify-center">
            <div className="w-16 h-2 bg-amber-400/40 rounded-full" />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            audioManager.playCrystalResonance();
            onConsultCrystal();
          }}
          className="mt-2 min-h-11 max-w-[36vw] px-2 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-sans font-bold text-[10px] sm:text-xs tracking-wide text-center leading-tight shadow-lg shadow-sky-500/30 border border-sky-400/40 flex items-center space-x-2"
        >
          <span>Consulter la Voyance</span>
        </motion.button>
      </div>

      {/* Enchanted Wand */}
      <motion.button
        type="button"
        aria-label={isWandActive ? 'Ranger la baguette magique' : 'Équiper la baguette magique'}
        aria-pressed={isWandActive}
        whileHover={{ scale: 1.2, rotate: -20 }}
        onClick={() => {
          onToggleWand();
          audioManager.playWandSparkle();
        }}
        className="absolute top-[42%] left-[6%] cursor-pointer group flex items-center space-x-2 min-h-11 min-w-11 p-2 rounded-xl bg-slate-900/40 hover:bg-slate-900/80 border border-transparent hover:border-amber-500/40 transition"
        title="Équiper/Ranger la Baguette"
      >
        <div className="relative w-3 h-28 bg-gradient-to-b from-amber-200 via-amber-800 to-stone-800 rounded-full transform -rotate-45 shadow-2xl border border-amber-400/50">
          <span className="absolute -top-3 -left-3 text-2xl animate-spin duration-1000">
            ✨
          </span>
        </div>
        <span className="hidden md:inline text-xs font-serif font-bold text-amber-300 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
          {isWandActive ? 'Ranger baguette' : 'Équiper baguette'}
        </span>
      </motion.button>

      {/* Ancient Parchment Scroll */}
      <motion.button
        type="button"
        aria-label="Lire le parchemin secret : Formules"
        whileHover={{ scale: 1.15, y: -5 }}
        onClick={() => {
          audioManager.playPageTurn();
          onOpenBook(SPELL_BOOKS[1].id);
        }}
        className="hidden md:flex absolute top-[38%] right-[8%] cursor-pointer group min-h-11 p-3 rounded-2xl bg-[#e8d4a8] border-2 border-[#8d6e63] transform rotate-12 shadow-[0_10px_20px_rgba(0,0,0,0.8)] flex items-center space-x-2"
        title="Lire le parchemin secret : Formules"
      >
        <span className="text-2xl">📜</span>
        <span className="text-xs font-serif font-bold text-[#3e2723] hidden md:inline">
          Formules
        </span>
      </motion.button>

      {/* Mystical Moth Souls / Wisps flying around */}
      {[...Array(4)].map((_, i) => {
        const positions = [
          { top: '70%', left: '5%' },
          { top: '25%', right: '15%' },
          { top: '60%', left: '45%' },
          { top: '75%', right: '40%' }
        ];
        const pos = positions[i] || positions[0];
        return (
          <motion.div
            key={`moth-${i}`}
            animate={{
              x: [0, 30, -20, 40, 0],
              y: [0, -40, -20, -50, 0],
              scale: [1, 1.2, 0.9, 1.1, 1],
              opacity: [0.4, 0.8, 0.5, 0.9, 0.4]
            }}
            transition={{ duration: 10 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 1.5 }}
            className="absolute w-4 h-4 rounded-full bg-amber-300/80 blur-sm pointer-events-none"
            style={pos}
          >
            <span className="absolute inset-0 rounded-full bg-amber-200 animate-pulse" />
            <span className="absolute -inset-1 rounded-full bg-amber-400/30 blur-md" />
          </motion.div>
        );
      })}

    </div>
  );
};