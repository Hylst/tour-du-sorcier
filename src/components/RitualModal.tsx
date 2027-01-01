import React from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Wand2, Droplets, Moon, Star, CheckCircle2, Lock, Flame } from 'lucide-react';
import { Ritual } from '../data/esotericData';
import { INGREDIENTS } from '../data/fantasyData';
import { Character } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';
import confetti from 'canvas-confetti';

interface RitualModalProps {
  isOpen: boolean;
  onClose: () => void;
  rituals: Ritual[];
  setRituals: React.Dispatch<React.SetStateAction<Ritual[]>>;
  character: Character;
  ingredientStock: Record<string, number>;
  onComplete: (ritual: Ritual) => void;
}

const STEP_ICONS: Record<string, React.ReactNode> = {
  'ingredient': <Droplets className="w-4 h-4 text-emerald-400" />,
  'incantation': <Wand2 className="w-4 h-4 text-purple-400" />,
  'meditation': <Moon className="w-4 h-4 text-indigo-400" />,
  'drawing': <Sparkles className="w-4 h-4 text-amber-400" />
};

const TRACE_TARGET = 180;
const MEDITATION_SECONDS = 3;

const ingredientName = (id: string): string =>
  INGREDIENTS.find(ingredient => ingredient.id === id)?.name ?? id;

const ingredientIcon = (id: string): string =>
  INGREDIENTS.find(ingredient => ingredient.id === id)?.icon ?? '•';

export const RitualModal: React.FC<RitualModalProps> = ({
  isOpen,
  onClose,
  rituals,
  setRituals,
  character,
  ingredientStock,
  onComplete,
}) => {
  const [selectedRitual, setSelectedRitual] = React.useState<Ritual | null>(null);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isPerforming, setIsPerforming] = React.useState(false);
  const [meditationRemaining, setMeditationRemaining] = React.useState<number | null>(null);
  const [traceDistance, setTraceDistance] = React.useState(0);

  const completionTimerRef = React.useRef<number | null>(null);
  const meditationTimerRef = React.useRef<number | null>(null);
  const traceActiveRef = React.useRef(false);
  const tracePointRef = React.useRef<{ x: number; y: number } | null>(null);
  const traceDistanceRef = React.useRef(0);
  const traceDoneRef = React.useRef(false);

  const clearTimers = React.useCallback(() => {
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    if (meditationTimerRef.current !== null) {
      window.clearTimeout(meditationTimerRef.current);
      meditationTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  React.useEffect(() => {
    if (isOpen) return;
    clearTimers();
    setSelectedRitual(null);
    setCurrentStep(0);
    setIsPerforming(false);
    setMeditationRemaining(null);
    setTraceDistance(0);
    traceDistanceRef.current = 0;
    traceDoneRef.current = false;
  }, [isOpen, clearTimers]);

  const missingIngredients = (ritual: Ritual): string[] =>
    ritual.requiredIngredients.filter(id => (ingredientStock[id] ?? 0) < 1);

  const missingSpells = (ritual: Ritual): string[] =>
    ritual.requiredSpells.filter(
      id => !character.knownSpells.some(spell => spell.id === id && spell.unlocked)
    );

  const resetStepInputs = () => {
    setMeditationRemaining(null);
    setTraceDistance(0);
    traceDistanceRef.current = 0;
    traceDoneRef.current = false;
    traceActiveRef.current = false;
    tracePointRef.current = null;
  };

  const advanceStep = () => {
    if (!selectedRitual || isPerforming) return;
    if (currentStep >= selectedRitual.steps.length) return;

    audioManager.playSpellCast();
    resetStepInputs();

    if (currentStep + 1 >= selectedRitual.steps.length) {
      const finishedRitual = selectedRitual;
      setIsPerforming(true);

      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
      completionTimerRef.current = window.setTimeout(() => {
        completionTimerRef.current = null;
        audioManager.playSuccessFanfare();
        confetti({
          disableForReducedMotion: true,
          particleCount: 150,
          spread: 100,
          origin: { y: 0.4 },
          colors: ['#fbbf24', '#a855f7', '#ec4899', '#38bdf8']
        });

        setRituals(prev => prev.map(ritual =>
          ritual.id === finishedRitual.id && !ritual.completed
            ? { ...ritual, completed: true }
            : ritual
        ));

        onComplete(finishedRitual);
        setIsPerforming(false);
        setSelectedRitual(null);
        setCurrentStep(0);
          }, 2000);
      return;
    }

    setCurrentStep(prev => prev + 1);
  };

  const advanceStepRef = React.useRef(advanceStep);
  advanceStepRef.current = advanceStep;

  React.useEffect(() => {
    if (meditationRemaining === null) return;
    if (meditationRemaining <= 0) {
      setMeditationRemaining(null);
      advanceStepRef.current();
      return;
    }
    const timer = window.setTimeout(() => {
      setMeditationRemaining(prev => (prev === null ? null : prev - 1));
    }, 1000);
    meditationTimerRef.current = timer;
    return () => window.clearTimeout(timer);
  }, [meditationRemaining]);

  const startRitual = (ritual: Ritual) => {
    if (ritual.completed || character.level < ritual.requiredLevel) {
      audioManager.playSpellCast();
      return;
    }
    if (missingIngredients(ritual).length > 0 || missingSpells(ritual).length > 0) {
      audioManager.playSpellCast();
      return;
    }
    setSelectedRitual(ritual);
    setCurrentStep(0);
    setIsPerforming(false);
    resetStepInputs();
  };

  const closeRitual = () => {
    clearTimers();
    setSelectedRitual(null);
    setCurrentStep(0);
    setIsPerforming(false);
    resetStepInputs();
    audioManager.playPageTurn();
  };

  const handleTraceDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (traceDoneRef.current) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    traceActiveRef.current = true;
    tracePointRef.current = { x: event.clientX, y: event.clientY };
    traceDistanceRef.current = 0;
    setTraceDistance(0);
  };

  const handleTraceMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!traceActiveRef.current || traceDoneRef.current) return;
    const previous = tracePointRef.current;
    tracePointRef.current = { x: event.clientX, y: event.clientY };
    if (!previous) return;
    const distance = Math.hypot(event.clientX - previous.x, event.clientY - previous.y);
    traceDistanceRef.current += distance;
    setTraceDistance(Math.min(TRACE_TARGET, Math.round(traceDistanceRef.current)));
    if (traceDistanceRef.current >= TRACE_TARGET && !traceDoneRef.current) {
      traceDoneRef.current = true;
      traceActiveRef.current = false;
      advanceStepRef.current();
    }
  };

  const handleTraceUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    traceActiveRef.current = false;
    tracePointRef.current = null;
  };

  if (!isOpen) return null;

  const step = selectedRitual && currentStep < selectedRitual.steps.length
    ? selectedRitual.steps[currentStep]
    : null;
  const currentSpell = selectedRitual
    ? character.knownSpells.find(spell => selectedRitual.requiredSpells.includes(spell.id))
    : null;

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
            type="button"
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
          <div
            tabIndex={0}
            role="region"
            aria-label="Liste des rituels"
            className="flex-1 overflow-y-auto p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-fuchsia-300"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rituals.map(ritual => {
                const missingIng = missingIngredients(ritual);
                const missingSp = missingSpells(ritual);
                const levelOk = character.level >= ritual.requiredLevel;
                const isAvailable = levelOk && missingIng.length === 0 && missingSp.length === 0;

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
                          <Symbol icon={ritual.icon} className="w-8 h-8" />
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
                        <span className={levelOk ? 'text-emerald-400' : 'text-rose-400'}>
                          {ritual.requiredLevel} {levelOk ? '✓' : '🔒'}
                        </span>
                      </div>
                      <div className="flex items-start space-x-2 text-slate-300">
                        <span className="text-emerald-400 font-bold shrink-0">Ingrédients :</span>
                        <span className="flex flex-wrap gap-1.5">
                          {ritual.requiredIngredients.map(id => {
                            const count = ingredientStock[id] ?? 0;
                            return (
                              <span key={id} className={count > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                <Symbol icon={ingredientIcon(id)} className="inline-block w-4 h-4 align-[-2px]" /> {ingredientName(id)} ({count})
                              </span>
                            );
                          })}
                        </span>
                      </div>
                      <div className="flex items-start space-x-2 text-slate-300">
                        <span className="text-purple-400 font-bold shrink-0">Sorts requis :</span>
                        <span className="flex flex-wrap gap-1.5">
                          {ritual.requiredSpells.map(id => {
                            const spell = character.knownSpells.find(entry => entry.id === id);
                            const available = !!spell?.unlocked;
                            return (
                              <span key={id} className={available ? 'text-emerald-300' : 'text-rose-300'}>
                                {available ? '✓' : '✗'} {spell?.name ?? id}
                              </span>
                            );
                          })}
                        </span>
                      </div>
                      {ritual.reward.permanentBuff && (
                        <div className="flex items-start space-x-2 text-slate-300">
                          <span className="text-amber-400 font-bold">Bénédiction :</span>
                          <span className="italic">{ritual.reward.permanentBuff.name}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => startRitual(ritual)}
                      disabled={!isAvailable || ritual.completed}
                      className={`w-full min-h-11 py-2.5 rounded-xl text-sm font-bold font-sans transition flex items-center justify-center space-x-2 ${
                        ritual.completed
                          ? 'bg-gradient-to-r from-amber-700 to-yellow-700 text-white'
                          : !levelOk
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : !isAvailable
                          ? 'bg-slate-800 text-rose-300 cursor-not-allowed'
                          : 'bg-gradient-to-r from-fuchsia-700 to-purple-700 text-white hover:from-fuchsia-600 hover:to-purple-600 shadow-lg shadow-fuchsia-500/30'
                      }`}
                    >
                      {!levelOk ? (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Niveau {ritual.requiredLevel} requis</span>
                        </>
                      ) : ritual.completed ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Rituel Accompli</span>
                        </>
                      ) : missingSp.length > 0 ? (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Sorts manquants</span>
                        </>
                      ) : missingIng.length > 0 ? (
                        <>
                          <Droplets className="w-4 h-4" />
                          <span>Ingrédients manquants</span>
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
                  <Symbol icon={selectedRitual.icon} className="w-16 h-16" />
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
              {step && !isPerforming && (
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-900/40 to-purple-900/40 border-2 border-fuchsia-500/50 shadow-lg shadow-fuchsia-500/30 text-center"
                >
                  <div className="flex items-center justify-center space-x-2 mb-3">
                    {STEP_ICONS[step.action]}
                    <span className="text-xs uppercase tracking-widest text-fuchsia-300 font-bold">
                      Étape {currentStep + 1} sur {selectedRitual.steps.length}
                    </span>
                  </div>
                  <p className="text-lg text-slate-100 font-serif leading-relaxed mb-4">
                    {step.description}
                  </p>

                  {step.action === 'ingredient' && (
                    <button
                      type="button"
                      onClick={advanceStep}
                      className="min-h-11 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 text-white font-bold font-sans text-sm hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/40 border border-emerald-300/40 transition"
                    >
                      🧪 Verser l'ingrédient
                    </button>
                  )}

                  {step.action === 'incantation' && (
                    <div className="space-y-3">
                      <p className="text-sm text-purple-200 italic font-serif">
                        « {currentSpell?.incantation ?? 'Les mots anciens se perdent dans le silence.'} »
                      </p>
                      <button
                        type="button"
                        onClick={advanceStep}
                        className="min-h-11 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 text-white font-bold font-sans text-sm hover:from-purple-600 hover:to-indigo-600 shadow-lg shadow-purple-500/40 border border-purple-300/40 transition"
                      >
                        🗣️ Prononcer l'incantation
                      </button>
                    </div>
                  )}

                  {step.action === 'meditation' && (
                    <div className="space-y-3">
                      <p className="text-sm text-indigo-200 font-sans">
                        Respirez lentement et laissez la lune vous traverser.
                      </p>
                      {meditationRemaining === null ? (
                        <button
                          type="button"
                          onClick={() => setMeditationRemaining(MEDITATION_SECONDS)}
                          className="min-h-11 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-700 to-sky-700 text-white font-bold font-sans text-sm hover:from-indigo-600 hover:to-sky-600 shadow-lg shadow-indigo-500/40 border border-indigo-300/40 transition"
                        >
                          🌙 Méditer {MEDITATION_SECONDS} secondes
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                            <motion.div
                              animate={{ width: `${((MEDITATION_SECONDS - meditationRemaining) / MEDITATION_SECONDS) * 100}%` }}
                              className="h-full bg-gradient-to-r from-indigo-500 to-sky-400"
                            />
                          </div>
                          <p className="text-sm text-sky-300 font-sans">
                            Méditation en cours... {meditationRemaining}s
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {step.action === 'drawing' && (
                    <div className="space-y-3">
                      <div
                        role="img"
                        aria-label="Zone de tracé du sceau"
                        onPointerDown={handleTraceDown}
                        onPointerMove={handleTraceMove}
                        onPointerUp={handleTraceUp}
                        onPointerCancel={handleTraceUp}
                        className="mx-auto w-40 h-40 rounded-full border-2 border-dashed border-amber-400/60 bg-slate-950/60 flex items-center justify-center touch-none cursor-crosshair select-none"
                        style={{ touchAction: 'none' }}
                      >
                        <Flame className="w-8 h-8 text-amber-400/70" aria-hidden="true" />
                      </div>
                      <div className="h-2 w-40 mx-auto rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-[width]"
                          style={{ width: `${(traceDistance / TRACE_TARGET) * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-amber-200 font-sans">
                        Tracez le sceau avec le doigt ou la souris.
                      </p>
                    </div>
                  )}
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
                  {selectedRitual.steps.map((ritualStep, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center space-x-3 p-2 rounded-lg ${
                        idx < currentStep ? 'bg-emerald-900/30 text-emerald-200' : 'bg-slate-900/30 text-slate-500'
                      }`}
                    >
                      {STEP_ICONS[ritualStep.action]}
                      <span className="text-xs font-sans">{ritualStep.description}</span>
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
