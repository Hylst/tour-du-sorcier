import React from 'react';
import { motion } from 'framer-motion';
import { X, Star, Lock, CheckCircle2, Circle, Sparkles, Eye, Heart, Flame, Wand2 } from 'lucide-react';
import { TalentNode } from '../data/esotericData';
import { Character } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';
import confetti from 'canvas-confetti';

interface TalentTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  talents: TalentNode[];
  setTalents: React.Dispatch<React.SetStateAction<TalentNode[]>>;
  availablePoints: number;
  setAvailablePoints: React.Dispatch<React.SetStateAction<number>>;
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
}

const EFFECT_LABELS: Record<string, string> = {
  manaBonus: 'Éther max',
  healthBonus: 'Vitalité max',
  magicBonus: 'Magie',
  wisdomBonus: 'Sagesse',
  perceptionBonus: 'Perception',
  charismeBonus: 'Charisme',
  spellDamageBonus: 'Dégâts des sorts',
  critChanceBonus: 'Chance critique',
  manaRegenBonus: 'Régénération d\'éther'
};

const BRANCH_COLORS: Record<string, { border: string; bg: string; text: string; glow: string; icon: React.ReactNode }> = {
  'élémentaire': { border: 'border-rose-500/40', bg: 'bg-rose-950/30', text: 'text-rose-200', glow: 'shadow-rose-500/30', icon: <Flame className="w-5 h-5" /> },
  'divinatoire': { border: 'border-purple-500/40', bg: 'bg-purple-950/30', text: 'text-purple-200', glow: 'shadow-purple-500/30', icon: <Eye className="w-5 h-5" /> },
  'alchimique': { border: 'border-emerald-500/40', bg: 'bg-emerald-950/30', text: 'text-emerald-200', glow: 'shadow-emerald-500/30', icon: <Sparkles className="w-5 h-5" /> },
  'invocation': { border: 'border-amber-500/40', bg: 'bg-amber-950/30', text: 'text-amber-200', glow: 'shadow-amber-500/30', icon: <Heart className="w-5 h-5" /> },
  'illusion': { border: 'border-fuchsia-500/40', bg: 'bg-fuchsia-950/30', text: 'text-fuchsia-200', glow: 'shadow-fuchsia-500/30', icon: <Wand2 className="w-5 h-5" /> }
};

const TIER_LABELS: Record<number, string> = {
  1: 'Novice Ésotérique',
  2: 'Adepte Confirmé',
  3: 'Expert Arcanique',
  4: 'Maître du Mystère',
  5: 'Archimage Transcendant'
};

export const TalentTreeModal: React.FC<TalentTreeModalProps> = ({
  isOpen,
  onClose,
  talents,
  setTalents,
  availablePoints,
  setAvailablePoints,
  setCharacter,
}) => {
  const [selectedNode, setSelectedNode] = React.useState<TalentNode | null>(null);

  if (!isOpen) return null;

  const unlockTalent = (talent: TalentNode) => {
    if (talent.unlocked || availablePoints < talent.cost) {
      audioManager.playSpellCast();
      return;
    }

    // Check prerequisites
    const allPrereqsMet = talent.prerequisites.every(reqId =>
      talents.find(t => t.id === reqId)?.unlocked
    );

    if (!allPrereqsMet) {
      audioManager.playSpellCast();
      return;
    }

    audioManager.playSuccessFanfare();
    setAvailablePoints(prev => prev - talent.cost);

    setTalents(prev => prev.map(t => t.id === talent.id ? { ...t, unlocked: true } : t));

    // Apply effects to character
    setCharacter((prev: Character) => {
      let newStats = { ...prev.stats };
      let newMaxMana = prev.maxMana;
      let newMaxHealth = prev.maxHealth;

      if (talent.effect.manaBonus) newMaxMana += talent.effect.manaBonus;
      if (talent.effect.healthBonus) newMaxHealth += talent.effect.healthBonus;
      if (talent.effect.magicBonus) newStats.magie += talent.effect.magicBonus;
      if (talent.effect.wisdomBonus) newStats.sagesse += talent.effect.wisdomBonus;
      if (talent.effect.perceptionBonus) newStats.perception += talent.effect.perceptionBonus;
      if (talent.effect.charismeBonus) newStats.charisme += talent.effect.charismeBonus;

      return {
        ...prev,
        stats: newStats,
        maxMana: newMaxMana,
        maxHealth: newMaxHealth,
        mana: Math.min(prev.mana, newMaxMana),
        health: Math.min(prev.health, newMaxHealth)
      };
    });

    if (talent.tier === 5) {
      // Ultimate unlock celebration
      setTimeout(() => {
        confetti({
        disableForReducedMotion: true,
          particleCount: 200,
          spread: 120,
          origin: { y: 0.3 }
        });
      }, 500);
    }
  };

  const groupedTalents = talents.reduce<Record<string, TalentNode[]>>((acc, t) => {
    if (!acc[t.branch]) acc[t.branch] = [];
    acc[t.branch].push(t);
    return acc;
  }, {});

  return (
    <div role="dialog" aria-modal="true" aria-label="Arbre des talents" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-6xl max-h-[95vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1a0d2e] via-[#0a0613] to-[#1a0613] border-2 border-amber-500/40 shadow-[0_0_150px_rgba(251,191,36,0.25)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-amber-950 via-orange-950 to-purple-950 border-b border-amber-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-2xl shadow-xl shadow-amber-500/40 border border-amber-300/50"
            >
              🌟
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-amber-200 font-serif tracking-wide">
                Arbre des Talents Arcaniques
              </h2>
              <p className="text-xs text-amber-300/80 font-sans">
                Éveillez votre potentiel caché et forgez votre voie magique
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              audioManager.playPageTurn();
              onClose();
            }}
            className="min-w-11 min-h-11 p-2 text-amber-200/60 hover:text-amber-300 hover:bg-amber-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Points Counter */}
        <div className="px-6 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-center">
          <div className="flex items-center space-x-2 px-5 py-2 bg-gradient-to-r from-amber-900/60 to-yellow-900/60 rounded-2xl border border-amber-500/50 shadow-lg">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="text-base font-bold text-amber-200 font-sans">
              {availablePoints} Point{availablePoints > 1 ? 's' : ''} d'Essence
            </span>
          </div>
        </div>

        {/* Talent Tree Container */}
        <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-slate-950 via-purple-950/10 to-slate-950">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {Object.entries(groupedTalents).map(([branch, branchTalents]) => {
              const color = BRANCH_COLORS[branch];
              const sortedTalents = branchTalents.sort((a, b) => a.tier - b.tier);

              return (
                <div key={branch} className={`rounded-2xl border-2 ${color.border} ${color.bg} p-4 shadow-xl ${color.glow}`}>
                  <div className="text-center mb-4">
                    <div className={`flex items-center justify-center space-x-2 ${color.text}`}>
                      {color.icon}
                      <h3 className="text-base font-bold font-serif capitalize tracking-wide">
                        {branch}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {sortedTalents.map(talent => {
                      const isPrereqMet = talent.prerequisites.every(reqId =>
                        talents.find(t => t.id === reqId)?.unlocked
                      );
                      const canUnlock = !talent.unlocked && isPrereqMet && availablePoints >= talent.cost;

                      return (
                        <motion.div
                          key={talent.id}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => setSelectedNode(talent)}
                          className={`relative p-3 rounded-xl border-2 cursor-pointer transition ${
                            talent.unlocked
                              ? 'bg-gradient-to-br from-amber-900/40 to-yellow-900/40 border-amber-400/60 shadow-lg shadow-amber-400/30'
                              : isPrereqMet
                              ? 'bg-slate-900/50 border-slate-700 hover:border-amber-500/40'
                              : 'bg-slate-950/60 border-slate-800 opacity-50'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${
                              talent.unlocked ? 'bg-amber-500/20' : 'bg-slate-900/60'
                            }`}>
                              {talent.unlocked ? (
                                <CheckCircle2 className="w-5 h-5 text-amber-400" />
                              ) : isPrereqMet ? (
                                <Circle className="w-5 h-5 text-slate-500" />
                              ) : (
                                <Lock className="w-5 h-5 text-slate-600" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm font-bold text-slate-100 font-serif">{talent.name}</h4>
                                <div className="flex items-center space-x-1">
                                  {[...Array(talent.tier)].map((_, i) => (
                                    <Star key={i} className="w-2.5 h-2.5 text-amber-400 fill-current" />
                                  ))}
                                </div>
                              </div>
                              <p className="text-[10px] text-slate-400 font-sans italic mt-0.5 leading-tight">
                                {talent.description}
                              </p>
                              <div className="flex items-center justify-between mt-1.5">
                                <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">
                                  Palier {talent.tier} • {TIER_LABELS[talent.tier]}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  talent.unlocked
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : canUnlock
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-slate-700/50 text-slate-400'
                                }`}>
                                  {talent.unlocked ? '✓ Débloqué' : `${talent.cost} pts`}
                                </span>
                              </div>
                            </div>
                          </div>

                          {canUnlock && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                unlockTalent(talent);
                              }}
                              className="w-full mt-2 min-h-11 py-1.5 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-700 text-white text-[10px] font-bold hover:from-emerald-600 hover:to-teal-600 transition shadow shadow-emerald-500/30"
                            >
                              ⚡ Débloquer
                            </button>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Talent Detail */}
        {selectedNode && (
          <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Symbol icon={selectedNode.icon} className="w-8 h-8" />
                <div>
                  <h3 className="text-lg font-bold text-amber-200 font-serif">{selectedNode.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">{selectedNode.description}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {Object.entries(selectedNode.effect).map(([stat, value]) => (
                  <span key={stat} className="px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/30 rounded text-[10px] font-bold text-emerald-300">
                    +{value} {EFFECT_LABELS[stat] ?? stat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};