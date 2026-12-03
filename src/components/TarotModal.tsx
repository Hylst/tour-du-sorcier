import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Star, Moon, Sun, Eye } from 'lucide-react';
import { TarotCard, TAROT_DECK } from '../data/esotericData';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';
import confetti from 'canvas-confetti';

interface TarotModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterLevel: number;
}

export const TarotModal: React.FC<TarotModalProps> = ({
  isOpen,
  onClose,
  characterLevel,
}) => {
  const [drawnCards, setDrawnCards] = React.useState<TarotCard[]>([]);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [selectedSpread, setSelectedSpread] = React.useState<'single' | 'past_present_future' | 'cross'>('single');
  const [shuffled, setShuffled] = React.useState(false);

  if (!isOpen) return null;

  const dealCards = () => {
    setIsDrawing(true);
    audioManager.playPageTurn();

    setTimeout(() => {
      let count = 1;
      if (selectedSpread === 'past_present_future') count = 3;
      if (selectedSpread === 'cross') count = 5;

      const shuffledDeck = [...TAROT_DECK].sort(() => Math.random() - 0.5);
      const drawn = shuffledDeck.slice(0, count);
      setDrawnCards(drawn);
      setShuffled(true);
      audioManager.playSuccessFanfare();
      setIsDrawing(false);
    }, 1500);
  };

  const resetReading = () => {
    setDrawnCards([]);
    setShuffled(false);
    audioManager.playPageTurn();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Tirage des arcanes" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-5xl max-h-[95vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1a0d2e] via-[#0a0613] to-[#1a0613] border-2 border-purple-500/40 shadow-[0_0_150px_rgba(168,85,247,0.3)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-950 via-fuchsia-950 to-purple-950 border-b border-purple-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-fuchsia-700 flex items-center justify-center text-2xl shadow-xl shadow-purple-500/40 border border-purple-300/50"
            >
              <Symbol icon="🃏" className="w-8 h-8" />
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-purple-100 font-serif tracking-wide">
                Le Tirage des Arcanes
              </h2>
              <p className="text-xs text-purple-300/80 font-sans">
                Consultez les cartes sacrées pour connaître votre destin
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              audioManager.playPageTurn();
              onClose();
            }}
            className="min-w-11 min-h-11 p-2 text-purple-200/60 hover:text-purple-300 hover:bg-purple-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Spread Selector */}
        {!shuffled && (
          <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800">
            <h3 className="text-sm font-bold text-purple-300 mb-3 font-serif tracking-wide">
              ✧ Choisissez votre Tirage ✧
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'single', label: 'Carte Unique', icon: <Star className="w-4 h-4" />, minLevel: 1 },
                { id: 'past_present_future', label: 'Passé / Présent / Futur', icon: <Moon className="w-4 h-4" />, minLevel: 3 },
                { id: 'cross', label: 'La Croix Céleste', icon: <Sparkles className="w-4 h-4" />, minLevel: 7 }
              ].map(spread => {
                const available = characterLevel >= spread.minLevel;
                return (
                  <button
                    key={spread.id}
                    onClick={() => {
                      if (available) {
                        setSelectedSpread(spread.id as any);
                        audioManager.playPageTurn();
                      } else {
                        audioManager.playSpellCast();
                      }
                    }}
                    disabled={!available}
                    className={`flex items-center space-x-2 min-h-11 px-3 py-2 rounded-xl text-xs font-bold font-sans transition ${
                      selectedSpread === spread.id
                        ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border border-purple-300/50 shadow-lg shadow-purple-500/30'
                        : available
                        ? 'bg-slate-900/60 text-slate-300 hover:text-purple-200 hover:bg-slate-800/60 border border-slate-700'
                        : 'bg-slate-950/80 text-slate-600 cursor-not-allowed border border-slate-800'
                    }`}
                  >
                    {spread.icon}
                    <span>{spread.label}</span>
                    {!available && <span className="text-[9px] opacity-70">(Niv. {spread.minLevel})</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tarot Table */}
        <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-slate-950 to-purple-950/10">
          {!shuffled ? (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
              {/* Deck of cards */}
              <div className="relative w-40 h-60">
                {[...Array(7)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      rotate: [(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10],
                      x: [0, i * 2 - 6, 0],
                      y: [0, i * 1 - 3, 0]
                    }}
                    transition={{ duration: 3 + i * 0.5, repeat: Infinity }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-900 via-purple-900 to-indigo-950 border-2 border-amber-400/40 shadow-2xl flex items-center justify-center"
                    style={{ transform: `translate(${i * 2 - 6}px, ${i * 1 - 3}px) rotate(${(Math.random() - 0.5) * 10}deg)` }}
                  >
                    <div className="absolute inset-2 rounded-xl border border-amber-400/30 flex items-center justify-center">
                      <span className="text-5xl opacity-30">⭐</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="text-center max-w-md">
                <h3 className="text-2xl font-bold text-purple-200 font-serif mb-2">
                  Le Jeu des 78 Arcanes
                </h3>
                <p className="text-sm text-slate-400 font-sans italic leading-relaxed">
                  Les cartes frémissent d'anticipation. Concentrez votre esprit, posez votre question
                  dans le silence de votre cœur, puis tirez les arcanes du destin.
                </p>
              </div>

              <button
                onClick={dealCards}
                disabled={isDrawing}
                className={`px-8 py-4 rounded-2xl text-lg font-bold font-serif tracking-wider transition shadow-2xl ${
                  isDrawing
                    ? 'bg-slate-800 text-slate-500 cursor-wait'
                    : 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 text-white hover:from-purple-500 hover:to-fuchsia-500 shadow-purple-500/50 border border-purple-300/40 hover:scale-105'
                }`}
              >
                {isDrawing ? (
                  <span className="flex items-center space-x-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                    <span>Les Arcanes se révèlent...</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-2">
                    <Eye className="w-5 h-5" />
                    <span>Tirer les Cartes</span>
                  </span>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {drawnCards.map((card, idx) => {
                  const positions = ['Présent', 'Passé', 'Futur', 'Obstacle', 'Issu'];
                  const position = selectedSpread === 'single' ? 'Votre Destin' : positions[idx];

                  return (
                    <motion.div
                      key={`${card.id}-${idx}`}
                      initial={{ opacity: 0, y: 50, rotateY: 180 }}
                      animate={{ opacity: 1, y: 0, rotateY: 0 }}
                      transition={{ duration: 0.8, delay: idx * 0.3 }}
                      className="relative p-6 rounded-3xl bg-gradient-to-br from-purple-900/60 via-indigo-900/40 to-slate-900/60 border-2 border-amber-500/50 shadow-[0_0_60px_rgba(251,191,36,0.2)]"
                    >
                      <div className="flex items-start space-x-6">
                        {/* Card Visual */}
                        <motion.div
                          whileHover={{ scale: 1.05, rotate: -2 }}
                          className="flex-shrink-0 w-24 h-36 rounded-xl bg-gradient-to-br from-amber-100 via-amber-50 to-amber-200 border-4 border-amber-600 shadow-2xl flex flex-col items-center justify-between p-2 relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-b from-yellow-200/50 to-amber-400/30" />
                          <div className="relative text-4xl filter drop-shadow-lg">
                            <Symbol icon={card.icon} className="w-12 h-12" />
                          </div>
                          <div className="relative text-[8px] font-bold text-amber-900 text-center leading-tight">
                            {card.name}
                          </div>
                          <div className="relative text-[10px] font-bold text-amber-800">
                            {card.number}
                          </div>
                          <div className="absolute top-1 left-1 w-1 h-1 rounded-full bg-amber-700" />
                          <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-amber-700" />
                        </motion.div>

                        {/* Card Meaning */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase tracking-wider">
                              {position}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                              card.arcana === 'majeur'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                : 'bg-slate-500/20 text-slate-300 border border-slate-500/40'
                            }`}>
                              Arcane {card.arcana}
                            </span>
                            {card.suit && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold uppercase">
                                {card.suit}
                              </span>
                            )}
                          </div>
                          <h4 className="text-xl font-bold text-amber-200 font-serif mb-2">
                            {card.name}
                          </h4>
                          <p className="text-xs text-slate-300 mb-2 leading-relaxed font-sans italic">
                            « {card.description} »
                          </p>
                          <div className="space-y-1.5">
                            <div className="flex items-start space-x-2">
                              <Sun className="w-3 h-3 text-yellow-400 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-amber-100 font-sans leading-relaxed">
                                <span className="font-bold">Sens droit :</span> {card.meaning}
                              </p>
                            </div>
                            <div className="flex items-start space-x-2">
                              <Moon className="w-3 h-3 text-indigo-400 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                                <span className="font-bold">Sens inversé :</span> {card.reversed}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Synthesis */}
              {drawnCards.length > 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: drawnCards.length * 0.3 }}
                  className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 shadow-xl"
                >
                  <h4 className="text-sm font-bold text-indigo-200 font-serif mb-2 flex items-center space-x-2">
                    <Sparkles className="w-4 h-4" />
                    <span>Synthèse de la Lecture</span>
                  </h4>
                  <p className="text-sm text-slate-200 italic font-serif leading-relaxed">
                    Les arcanes tissés ensemble révèlent une vérité plus profonde. Votre passé, votre
                    présent et votre avenir s'entrelacent comme les fils d'un tapis cosmique. Méditez
                    sur ces enseignements, car chaque carte est un miroir de votre âme en marche.
                  </p>
                </motion.div>
              )}

              <div className="flex justify-center space-x-3">
                <button
                  onClick={resetReading}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-700 text-white font-bold font-sans text-sm hover:from-purple-600 hover:to-fuchsia-600 shadow-lg shadow-purple-500/30 border border-purple-300/40"
                >
                  Nouveau Tirage
                </button>
                <button
                  onClick={() => {
                    audioManager.playSuccessFanfare();
                    confetti({
        disableForReducedMotion: true,
                      particleCount: 80,
                      spread: 70,
                      origin: { y: 0.4 },
                      colors: ['#fbbf24', '#a855f7', '#ec4899']
                    });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-700 to-yellow-600 text-white font-bold font-sans text-sm hover:from-amber-600 hover:to-yellow-500 shadow-lg shadow-amber-500/30 border border-amber-300/40"
                >
                  Célébrer
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};