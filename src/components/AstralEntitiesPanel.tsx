import React from 'react';
import { motion } from 'framer-motion';
import { X, Swords, Sparkles, Zap, Flame, Snowflake, Sun, Moon, Wand2, Star } from 'lucide-react';
import { AstralEntity } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import { Symbol } from './Symbol';

interface AstralEntitiesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  entities: AstralEntity[];
  onSelectEntity: (entity: AstralEntity) => void;
  playerLevel: number;
}

const NATURE_COLORS: Record<string, string> = {
  'éthérée': 'from-slate-700 to-slate-900 border-slate-500/40',
  'céleste': 'from-amber-700 to-yellow-900 border-amber-500/40',
  'abyssale': 'from-purple-900 to-slate-950 border-purple-500/40',
  'élémentaire': 'from-emerald-800 to-teal-900 border-emerald-500/40',
  'draconique': 'from-rose-900 to-orange-950 border-rose-500/40'
};

const ELEMENTAL_ICONS: Record<string, React.ReactNode> = {
  'feu': <Flame className="w-4 h-4 text-orange-400" />,
  'eau': <Snowflake className="w-4 h-4 text-sky-400" />,
  'terre': <Zap className="w-4 h-4 text-amber-600" />,
  'air': <Zap className="w-4 h-4 text-cyan-300" />,
  'lumière': <Sun className="w-4 h-4 text-yellow-300" />,
  'ombre': <Moon className="w-4 h-4 text-indigo-400" />,
  'étoile': <Sparkles className="w-4 h-4 text-fuchsia-400" />,
  'vide': <Zap className="w-4 h-4 text-purple-400" />
};

const REQUIRED_LEVELS: Record<string, number> = {
  'entity_wraith_initiate': 1,
  'entity_stellar_seraph': 3,
  'entity_void_weaver': 7,
  'entity_ancient_dragon': 12
};

export const AstralEntitiesPanel: React.FC<AstralEntitiesPanelProps> = ({
  isOpen,
  onClose,
  entities,
  onSelectEntity,
  playerLevel,
}) => {
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Bestiaire céleste" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 border-2 border-rose-500/30 shadow-[0_0_100px_rgba(244,63,94,0.15)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-rose-950 via-purple-950 to-slate-950 border-b border-rose-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-purple-700 flex items-center justify-center text-2xl shadow-xl border border-rose-300/50"
            >
              ⚔️
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-rose-100 font-serif tracking-wide">
                Le Bestiaire Céleste
              </h2>
              <p className="text-xs text-rose-300/80 font-sans">
                Affrontez les entités astrales pour forger votre légende
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              audioManager.playPageTurn();
              onClose();
            }}
            className="min-w-11 min-h-11 p-2 text-rose-200/60 hover:text-rose-300 hover:bg-rose-950/40 transition rounded-xl"
          >
            <span className="sr-only">Fermer</span><X aria-hidden="true" className="w-6 h-6" />
          </button>
        </div>

        {/* Entities Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entities.map(entity => {
              const reqLevel = REQUIRED_LEVELS[entity.id] || 1;
              const isUnlocked = entity.defeated || playerLevel >= reqLevel;
              const colorClass = NATURE_COLORS[entity.nature];

              return (
                <motion.div
                  key={entity.id}
                  whileHover={{ scale: isUnlocked ? 1.02 : 1 }}
                  className={`relative p-5 rounded-2xl bg-gradient-to-br ${colorClass} border-2 shadow-xl overflow-hidden ${!isUnlocked ? 'opacity-60 grayscale' : ''}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <motion.div
                        animate={!entity.defeated && isUnlocked ? { y: [0, -5, 0] } : {}}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-16 h-16 rounded-2xl bg-slate-900/60 flex items-center justify-center text-4xl border border-slate-700/50"
                      >
                        <Symbol icon={entity.icon} className="w-11 h-11" />
                      </motion.div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-100 font-serif">
                          {entity.name}
                        </h3>
                        <p className="text-[10px] uppercase tracking-widest text-slate-300/80 font-sans italic">
                          {entity.title}
                        </p>
                        <div className="flex items-center space-x-1 mt-1">
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950/60 text-slate-300 border border-slate-700/50">
                            {entity.nature}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            Niv. {reqLevel}
                          </span>
                        </div>
                      </div>
                    </div>
                    {entity.defeated && (
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-2xl"
                      >
                        🏆
                      </motion.div>
                    )}
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed font-sans italic mb-3">
                    {entity.description}
                  </p>

                  {/* Stats Row */}
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="text-[10px] bg-slate-950/40 rounded-lg p-2 border border-slate-700/50">
                      <div className="text-rose-300 font-bold uppercase tracking-wider">Vie</div>
                      <div className="text-slate-200 font-sans">{entity.maxHealth}</div>
                    </div>
                    <div className="text-[10px] bg-slate-950/40 rounded-lg p-2 border border-slate-700/50">
                      <div className="text-amber-300 font-bold uppercase tracking-wider">Attaque</div>
                      <div className="text-slate-200 font-sans">{entity.attackPower}</div>
                    </div>
                    <div className="text-[10px] bg-slate-950/40 rounded-lg p-2 border border-slate-700/50">
                      <div className="text-emerald-300 font-bold uppercase tracking-wider">Défense</div>
                      <div className="text-slate-200 font-sans">{entity.defensePower}</div>
                    </div>
                    <div className="text-[10px] bg-slate-950/40 rounded-lg p-2 border border-slate-700/50">
                      <div className="text-purple-300 font-bold uppercase tracking-wider">Récompense</div>
                      <div className="text-slate-200 font-sans">{entity.rewards.xp} exp</div>
                    </div>
                  </div>

                  {/* Weaknesses / Resistances */}
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center space-x-1 flex-wrap">
                      <span className="text-[9px] font-bold text-rose-300 uppercase">Faiblesses :</span>
                      {entity.weaknesses.map(w => (
                        <span key={w} className="w-5 h-5 flex items-center justify-center bg-slate-950/60 rounded border border-rose-500/30">
                          {ELEMENTAL_ICONS[w]}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center space-x-1 flex-wrap">
                      <span className="text-[9px] font-bold text-emerald-300 uppercase">Résistances :</span>
                      {entity.resistances.map(r => (
                        <span key={r} className="w-5 h-5 flex items-center justify-center bg-slate-950/60 rounded border border-emerald-500/30">
                          {ELEMENTAL_ICONS[r]}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!isUnlocked) {
                        audioManager.playSpellCast();
                        return;
                      }
                      audioManager.playSpellCast();
                      onSelectEntity(entity);
                      onClose();
                    }}
                    disabled={!isUnlocked}
                    className={`w-full min-h-11 py-2.5 rounded-xl text-sm font-bold font-sans transition flex items-center justify-center space-x-2 ${
                      !isUnlocked
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : entity.defeated
                        ? 'bg-gradient-to-r from-emerald-700 to-teal-700 text-white hover:from-emerald-600 hover:to-teal-600'
                        : 'bg-gradient-to-r from-rose-700 to-purple-700 text-white hover:from-rose-600 hover:to-purple-600 shadow-md shadow-rose-500/30'
                    }`}
                  >
                    {!isUnlocked ? (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Niveau {reqLevel} requis</span>
                      </>
                    ) : entity.defeated ? (
                      <>
                        <Star className="w-4 h-4" />
                        <span>Rejouer sans butin</span>
                      </>
                    ) : (
                      <>
                        <Swords className="w-4 h-4" />
                        <span>Défier l'entité</span>
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs font-sans">
          <div className="flex items-center space-x-2 text-slate-400">
            <Wand2 className="w-4 h-4 text-purple-400" />
            <span>Choisissez votre adversaire spirituel</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};