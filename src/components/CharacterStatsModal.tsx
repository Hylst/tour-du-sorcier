import React from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Plus, Minus, Zap, Brain, Eye, Heart, Coins } from 'lucide-react';
import { Character, CharacterStats } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';

interface CharacterStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
  onResetGame: () => void;
}

const STAT_LABELS: Record<keyof CharacterStats, string> = {
  sagesse: 'Sagesse Arcanique',
  magie: 'Magie',
  intelligence: 'Intelligence',
  perception: 'Perception Astrale',
  charisme: 'Charisme',
  chance: 'Chance Fatidique'
};

const STAT_ICONS: Record<keyof CharacterStats, React.ReactNode> = {
  sagesse: <Sparkles className="w-5 h-5 text-amber-400" />,
  magie: <Zap className="w-5 h-5 text-purple-400" />,
  intelligence: <Brain className="w-5 h-5 text-sky-400" />,
  perception: <Eye className="w-5 h-5 text-emerald-400" />,
  charisme: <Heart className="w-5 h-5 text-rose-400" />,
  chance: <Coins className="w-5 h-5 text-yellow-400" />
};

const STAT_DESCRIPTIONS: Record<keyof CharacterStats, string> = {
  sagesse: "Compréhension des mystères arcaniques et de la trame cosmique",
  magie: "Puissance brute de votre réservoir d'énergie mystique",
  intelligence: "Capacité à déchiffrer les grimoires anciens et formules",
  perception: "Acuité sensorielle pour discerner les entités astrales",
  charisme: "Magnétisme personnel et Force de conviction",
  chance: "Faveur des destins et fortune dans les recherches"
};

export const CharacterStatsModal: React.FC<CharacterStatsModalProps> = ({
  isOpen,
  onClose,
  character,
  setCharacter,
  onResetGame,
}) => {
  const [tempStats, setTempStats] = React.useState<CharacterStats>(character.stats);
  const [pointsToSpend, setPointsToSpend] = React.useState(character.essencePoints);

  React.useEffect(() => {
    setTempStats(character.stats);
    setPointsToSpend(character.essencePoints);
  }, [character.stats, character.essencePoints, isOpen]);

  if (!isOpen) return null;

  const increaseStat = (stat: keyof CharacterStats) => {
    if (pointsToSpend > 0) {
      setTempStats(prev => ({ ...prev, [stat]: prev[stat] + 1 }));
      setPointsToSpend(prev => prev - 1);
      audioManager.playPageTurn();
    }
  };

  const decreaseStat = (stat: keyof CharacterStats) => {
    if (tempStats[stat] > character.stats[stat]) {
      setTempStats(prev => ({ ...prev, [stat]: prev[stat] - 1 }));
      setPointsToSpend(prev => prev + 1);
      audioManager.playPageTurn();
    }
  };

  const saveChanges = () => {
    setCharacter(prev => ({ ...prev, stats: tempStats, essencePoints: pointsToSpend }));
    audioManager.playSuccessFanfare();
    onClose();
  };

  const cancelChanges = () => {
    setTempStats(character.stats);
    setPointsToSpend(character.essencePoints);
    audioManager.playPageTurn();
    onClose();
  };

  const totalSpent = character.essencePoints - pointsToSpend;

  return (
    <div role="dialog" aria-modal="true" aria-label="Caractéristiques arcaniques" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0 }}
        className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1a0d2e] to-[#0a0613] border-2 border-amber-500/40 shadow-[0_0_80px_rgba(251,191,36,0.2)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-amber-950 via-orange-950 to-purple-950 border-b border-amber-500/30">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-2xl shadow-xl shadow-amber-500/40 border border-amber-300/50">
              ✨
            </div>
            <div>
              <h2 className="text-2xl font-bold text-amber-200 font-serif tracking-wide">
                Caractéristiques Arcaniques
              </h2>
              <p className="text-xs text-indigo-300/80 font-sans">
                Répartissez votre Essence Spirituelle pour façonner votre destin
              </p>
            </div>
          </div>
          <button
            onClick={cancelChanges}
            className="min-w-11 min-h-11 p-2 text-amber-200/60 hover:text-amber-300 hover:bg-amber-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Points Counter */}
        <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800 flex items-center justify-center">
          <div className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-amber-900/50 to-yellow-900/50 rounded-xl border border-amber-500/40">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="text-sm font-sans font-bold text-amber-200">
              {pointsToSpend} Point{pointsToSpend > 1 ? 's' : ''} d'Essence à distribuer
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.keys(tempStats) as (keyof CharacterStats)[]).map(stat => {
              const currentVal = tempStats[stat];
              const baseVal = character.stats[stat];
              const added = currentVal - baseVal;

              return (
                <div key={stat} className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 shadow-xl">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900/50 border border-slate-700 flex items-center justify-center">
                        {STAT_ICONS[stat]}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-100 capitalize font-serif">
                          {STAT_LABELS[stat]}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-sans italic leading-tight">
                          {STAT_DESCRIPTIONS[stat]}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        aria-label={`Diminuer ${stat}`}
                        onClick={() => decreaseStat(stat)}
                        disabled={added <= 0}
                        className={`w-11 h-11 rounded-lg flex items-center justify-center transition ${
                          added > 0
                            ? 'bg-rose-900/50 hover:bg-rose-800 text-rose-300 border border-rose-700'
                            : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700'
                        }`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="relative w-12 text-center">
                        <span className="text-2xl font-bold text-amber-300 font-serif">
                          {currentVal}
                        </span>
                        {added > 0 && (
                          <span className="absolute -top-1 -right-2 text-[10px] text-emerald-400 font-bold">
                            +{added}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`Augmenter ${stat}`}
                        onClick={() => increaseStat(stat)}
                        disabled={pointsToSpend <= 0}
                        className={`w-11 h-11 rounded-lg flex items-center justify-center transition ${
                          pointsToSpend > 0
                            ? 'bg-emerald-900/50 hover:bg-emerald-800 text-emerald-300 border border-emerald-700'
                            : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Stat Bar */}
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: `${Math.min(100, (currentVal / 100) * 100)}%` }}
                      transition={{ duration: 0.4 }}
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Effacer la sauvegarde et recommencer l\'aventure depuis le début ?')) {
                onResetGame();
              }
            }}
            className="min-h-11 w-full sm:w-auto px-3 py-2 rounded-xl bg-rose-950/60 text-rose-300 hover:bg-rose-900/70 transition font-sans font-bold text-xs border border-rose-700/60"
          >
            Réinitialiser la partie
          </button>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={cancelChanges}
              className="min-h-11 w-full sm:w-auto px-5 py-2 rounded-xl bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition font-sans font-bold text-sm border border-slate-700"
            >
              Annuler
            </button>
            <button
              onClick={saveChanges}
              disabled={totalSpent === 0}
              className={`min-h-11 w-full sm:w-auto px-6 py-2 rounded-xl font-sans font-bold text-sm transition ${
                totalSpent > 0
                  ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/40 hover:scale-105'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Confirmer les changements
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};