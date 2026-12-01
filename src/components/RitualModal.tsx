import React from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Wand2, Droplets, Moon, Star, CheckCircle2, Lock } from 'lucide-react';
import { Ritual } from '../data/esotericData';
import { audioManager } from '../utils/audio';
import confetti from 'canvas-confetti';

interface RitualModalProps {
  isOpen: boolean;
  onClose: () => void;
  rituals: Ritual[];
  setRituals: React.Dispatch<React.SetStateAction<Ritual[]>>;
  characterLevel: number;
  onComplete: (ritual: Ritual) => void;
}

const STEP_ICONS: Record<string, React.ReactNode> = {
  'ingredient': <Droplets className="w-4 h-4 text-emerald-400" />,
  'incantation': <Wand2 className="w-4 h-4 text-purple-400" />,
  'meditation': <Moon className="w-4 h-4 text-indigo-400" />,
  'drawing': <Sparkles className="w-4 h-4 text-amber-400" />
};

export const RitualModal: React.FC<RitualModalProps> = ({
  isOpen,
  onClose,
  rituals,
  setRituals,
  characterLevel,
  onComplete,
}) => {
  const [selectedRitual, setSelectedRitual] = React.useState<Ritual | null>(null);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [completedSteps, setCompletedSteps] = React.useState<boolean[]>([]);
  const [isPerforming, setIsPerforming] = React.useState(false);

  if (!isOpen) return null;

  const startRitual = (ritual: Ritual) => {
    if (ritual.completed || characterLevel < ritual.requiredLevel) {
      audioManager.playSpellCast();
      return;
    }
    setSelectedRitual(ritual);
    setCurrentStep(0);
    setCompletedSteps(new Array(ritual.steps.length).fill(false));
  };

  const completeStep = () => {
    if (!selectedRitual) return;
    if (currentStep >= selectedRitual.steps.length) return;

    audioManager.playSpellCast();
    const newCompleted = [...completedSteps];
    newCompleted[currentStep] = true;
    setCompletedSteps(newCompleted);
    setCurrentStep(prev => prev + 1);

    if (currentStep + 1 >= selectedRitual.steps.length) {
      // Ritual complete
      setIsPerforming(true);
      setTimeout(() => {
        audioManager.playSuccessFanfare();
        confetti({
        disableForReducedMotion: true,
          particleCount: 150,
          spread: 100,
          origin: { y: 0.4 },
          colors: ['#fbbf24', '#a855f7', '#ec4899', '#38bdf8']
        });

        setRituals(prev => prev.map(r =>
          r.id === selectedRitual.id ? { ...r, completed: true } : r
        ));

        onComplete(selectedRitual);
        setIsPerforming(false);
        setSelectedRitual(null);
      }, 2000);
    }
  };

  const closeRitual = () => {
    setSelectedRitual(null);
    setCurrentStep(0);
    setCompletedSteps([]);
    setIsPerforming(false);
    audioManager.playPageTurn();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Sanctuaire des rituels" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-4xl max-h-[95vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1a0d2e] via-[#0a0613] to-[#1a0613] border-2 border-fuchsia-500/40 shadow-[0_0_150px_rgba(217,70,239,0.3)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-fuchsia-950 via-purple-950 to-indigo-950 border-b border-fuchsia-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-purple-700 flex items-center justify-center text-2xl shadow-xl shadow-fuchsia-500/40 border border-fuchsia-300/50"
            >
              ✨
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-fuchsia-100 font-serif tracking-wide">
                Le Sanctuaire des Rituels
              </h2>
              <p className="text-xs text-fuchsia-300/80 font-sans">
                Accomplissez des cérémonies sacrées pour recevoir les faveurs du cosmos
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (selectedRitual) closeRitual();
              else {
                audioManager.playPageTurn();
                onClose();
              }
            }}
            className="min-w-11 min-h-11 p-2 text-fuchsia-200/60 hover:text-fuchsia-300 hover:bg-fuchsia-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {!selectedRitual ? (
          /* Ritual List */
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rituals.map(ritual => {
                const isAvailable = characterLevel >= ritual.requiredLevel;
                return (
                  <motion.div
                    key={ritual.id}
                    whileHover={{ scale: isAvailable && !ritual.completed ? 1.02 : 1 }}
                    className={`relative p-5 rounded-2xl border-2 ${
                      ritual.completed
                        ? 'bg-gradient-to-br from-amber-900/30 to-yellow-900/20 border-amber-500/60'
                        : isAvailable
                        ? 'bg-gradient-to-br from-purple-900/40 to-fuchsia-900/30 border-fuchsia-500/50'
                        : 'bg-slate-900/60 border-slate-700 opacity-60'
                    } shadow-xl`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-3xl ${
                          ritual.completed ? 'bg-amber-500/20' : 'bg-fuchsia-500/20'
                        }`}>
                          {ritual.icon}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-100 font-serif">{ritual.name}</h3>
                          <p className="text-[10px] uppercase tracking-widest text-fuchsia-300/80 font-sans font-bold">
                            Durée : {ritual.duration} minutes
                          </p>
                        </div>
                      </div>
                      {ritual.completed && (
                        <motion.div
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="text-2xl"
                        >
                          🏆
                        </motion.div>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans italic mb-3">
                      {ritual.description}
                    </p>

                    <div className="space-y-1.5 mb-3 text-[11px]">
                      <div className="flex items-center space-x-2 text-slate-300">
                        <span className="text-purple-400 font-bold">Niveau requis :</span>
                        <span className={isAvailable ? 'text-emerald-400' : 'text-rose-400'}>
                          {ritual.requiredLevel} {isAvailable ? '✓' : '🔒'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-slate-300">
                        <span className="text-emerald-400 font-bold">Ingrédients :</span>
                        <span>{ritual.requiredIngredients.length} composants</span>
                      </div>
                      <div className="flex items-center space-x-2 text-slate-300">
                        <span className="text-purple-400 font-bold">Sorts requis :</span>
                        <span>{ritual.requiredSpells.length} incantation(s)</span>
                      </div>
                      {ritual.reward.permanentBuff && (
                        <div className="flex items-start space-x-2 text-slate-300">
                          <span className="text-amber-400 font-bold">Bénédiction :</span>
                          <span className="italic">{ritual.reward.permanentBuff.name}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => startRitual(ritual)}
                      disabled={!isAvailable || ritual.completed}
                      className={`w-full min-h-11 py-2.5 rounded-xl text-sm font-bold font-sans transition flex items-center justify-center space-x-2 ${
                        !isAvailable
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : ritual.completed
                          ? 'bg-gradient-to-r from-amber-700 to-yellow-700 text-white'
                          : 'bg-gradient-to-r from-fuchsia-700 to-purple-700 text-white hover:from-fuchsia-600 hover:to-purple-600 shadow-lg shadow-fuchsia-500/30'
                      }`}
                    >
                      {!isAvailable ? (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Niveau {ritual.requiredLevel} requis</span>
                        </>
                      ) : ritual.completed ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Rituel Accompli</span>
                        </>
                      ) : (
                        <>
                          <Star className="w-4 h-4" />
                          <span>Commencer le Rituel</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Ritual Performance */
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-6">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-block text-6xl mb-3 filter drop-shadow-[0_0_30px_rgba(217,70,239,0.8)]"
                >
                  {selectedRitual.icon}
                </motion.div>
                <h3 className="text-2xl font-bold text-fuchsia-200 font-serif mb-2">
                  {selectedRitual.name}
                </h3>
                <p className="text-sm text-slate-300 italic leading-relaxed">
                  {selectedRitual.description}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="flex justify-center space-x-2 mb-6">
                {selectedRitual.steps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-10 h-2 rounded-full transition ${
                      idx < currentStep
                        ? 'bg-emerald-500'
                        : idx === currentStep
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              {/* Current Step Display */}
              {currentStep < selectedRitual.steps.length && !isPerforming && (
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-900/40 to-purple-900/40 border-2 border-fuchsia-500/50 shadow-lg shadow-fuchsia-500/30 text-center"
                >
                  <div className="flex items-center justify-center space-x-2 mb-3">
                    {STEP_ICONS[selectedRitual.steps[currentStep].action]}
                    <span className="text-xs uppercase tracking-widest text-fuchsia-300 font-bold">
                      Étape {currentStep + 1} sur {selectedRitual.steps.length}
                    </span>
                  </div>
                  <p className="text-lg text-slate-100 font-serif leading-relaxed mb-4">
                    {selectedRitual.steps[currentStep].description}
                  </p>
                  <button
                    onClick={completeStep}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-fuchsia-700 to-purple-700 text-white font-bold font-sans text-sm hover:from-fuchsia-600 hover:to-purple-600 shadow-lg shadow-fuchsia-500/40 border border-fuchsia-300/40 hover:scale-105 transition"
                  >
                    ⚡ Accomplir cette étape
                  </button>
                </motion.div>
              )}

              {/* Ritual Complete Animation */}
              {isPerforming && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <motion.div
                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-amber-400 via-fuchsia-500 to-purple-600 flex items-center justify-center text-6xl shadow-[0_0_80px_rgba(251,191,36,0.8)]"
                  >
                    ✨
                  </motion.div>
                  <h3 className="text-3xl font-bold text-amber-300 font-serif mt-6 mb-2">
                    Le Rituel s'Accomplit !
                  </h3>
                  <p className="text-slate-300 font-sans">
                    Les énergies cosmiques convergent vers vous...
                  </p>
                </motion.div>
              )}

              {/* Completed Steps History */}
              {!isPerforming && (
                <div className="mt-6 space-y-2">
                  <h4 className="text-xs font-bold text-fuchsia-300 uppercase tracking-widest">
                    Étapes accomplies
                  </h4>
                  {selectedRitual.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center space-x-3 p-2 rounded-lg ${
                        idx < currentStep ? 'bg-emerald-900/30 text-emerald-200' : 'bg-slate-900/30 text-slate-500'
                      }`}
                    >
                      {STEP_ICONS[step.action]}
                      <span className="text-xs font-sans">{step.description}</span>
                      {idx < currentStep && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};