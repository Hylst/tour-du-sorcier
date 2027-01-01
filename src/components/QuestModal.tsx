import React from 'react';
import { motion } from 'framer-motion';
import { X, Award, CheckCircle2, Circle } from 'lucide-react';
import { Quest } from '../data/fantasyData';
import { audioManager } from '../utils/audio';
import confetti from 'canvas-confetti';

interface QuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  quests: Quest[];
}

export const QuestModal: React.FC<QuestModalProps> = ({
  isOpen,
  onClose,
  quests,
}) => {
  if (!isOpen) return null;

  const completedCount = quests.filter(q => q.completed).length;
  const progressPercent = Math.round((completedCount / quests.length) * 100);

  const handleCelebrate = () => {
    confetti({
        disableForReducedMotion: true,
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
    audioManager.playSuccessFanfare();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Quêtes" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-sans">
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl flex flex-col rounded-3xl bg-slate-900 border-2 border-emerald-500/40 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 border-b border-emerald-500/30">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-400/30">
              <Award className="w-6 h-6 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-amber-200 font-serif">
                Missions de l'Apprenti Sorcier
              </h2>
              <p className="text-xs text-emerald-300/80">
                Accomplissez les quêtes confiées par l'Archimage Geoffroy.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              audioManager.playPageTurn();
              onClose();
            }}
            className="min-w-11 min-h-11 p-2 text-indigo-300 hover:text-amber-300 transition rounded-xl hover:bg-indigo-900/50"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800 flex items-center space-x-4">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-300">
              <span>Progression initiatique</span>
              <span className="text-emerald-400">{completedCount} sur {quests.length} missions accomplies ({progressPercent}%)</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full shadow-lg shadow-emerald-500/50"
              />
            </div>
          </div>
          {progressPercent === 100 && (
            <button
              onClick={handleCelebrate}
              className="min-h-11 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/30 animate-bounce hover:scale-105 transition"
            >
              🎉 Célébrer !
            </button>
          )}
        </div>

        {/* Quests List */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Liste des quêtes"
          className="p-6 space-y-4 max-h-[60vh] overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-300"
        >
          {quests.map((quest) => (
            <div
              key={quest.id}
              className={`flex items-start justify-between p-4 rounded-2xl border transition-all ${
                quest.completed
                  ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-100 shadow-lg shadow-emerald-950/30'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className="mt-0.5">
                  {quest.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-600" />
                  )}
                </div>
                <div>
                  <h3 className={`text-base font-bold font-serif ${quest.completed ? 'text-emerald-300' : 'text-slate-200'}`}>
                    {quest.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {quest.description}
                  </p>
                  <div className="mt-2.5 inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px]">
                    <span className="text-amber-400/90 font-semibold">🎁 Récompense :</span>
                    <span className="text-slate-300">{quest.reward}</span>
                  </div>
                </div>
              </div>

              {quest.completed && (
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 ml-2 self-center">
                  Accompli
                </span>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};