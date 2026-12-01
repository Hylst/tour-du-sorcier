import React from 'react';
import { motion } from 'framer-motion';
import { X, Wand2, Sparkles, Flame, Snowflake, Wind, Sun, Moon, Zap } from 'lucide-react';
import { GrimoireSpell, Character } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';

interface SpellBookRPGModalProps {
  isOpen: boolean;
  onClose: () => void;
  knownSpells: GrimoireSpell[];
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
}

const ELEMENTAL_ICONS: Record<string, React.ReactNode> = {
  'feu': <Flame className="w-5 h-5 text-orange-400" />,
  'eau': <Snowflake className="w-5 h-5 text-sky-400" />,
  'terre': <Zap className="w-5 h-5 text-amber-600" />,
  'air': <Wind className="w-5 h-5 text-cyan-300" />,
  'lumière': <Sun className="w-5 h-5 text-yellow-300" />,
  'ombre': <Moon className="w-5 h-5 text-indigo-400" />,
  'étoile': <Sparkles className="w-5 h-5 text-fuchsia-400" />,
  'vide': <Zap className="w-5 h-5 text-purple-400" />
};

const RANK_COLORS: Record<string, string> = {
  'Apprenti': 'from-slate-600 to-slate-800 text-slate-200 border-slate-500/50',
  'Adepte': 'from-sky-600 to-blue-800 text-sky-100 border-sky-500/50',
  'Expert': 'from-purple-600 to-indigo-800 text-purple-100 border-purple-500/50',
  'Maître': 'from-amber-600 to-orange-800 text-amber-100 border-amber-500/50',
  'Archimage': 'from-fuchsia-600 to-pink-800 text-fuchsia-100 border-fuchsia-500/60'
};

export const SpellBookRPGModal: React.FC<SpellBookRPGModalProps> = ({
  isOpen,
  onClose,
  knownSpells,
  character,
  setCharacter,
}) => {
  const [castingSpell, setCastingSpell] = React.useState<GrimoireSpell | null>(null);
  const [showIncantation, setShowIncantation] = React.useState(false);

  if (!isOpen) return null;

  const handleCastSpell = (spell: GrimoireSpell) => {
    if (!spell.unlocked) {
      audioManager.playSpellCast();
      return;
    }
    if (character.mana < spell.manaCost) {
      audioManager.playSpellCast();
      return;
    }

    setCastingSpell(spell);
    setShowIncantation(true);
    audioManager.playSpellCast();

    setTimeout(() => {
      setShowIncantation(false);
      audioManager.playSuccessFanfare();
      setCharacter(prev => ({
        ...prev,
        mana: Math.max(0, prev.mana - spell.manaCost),
        experience: prev.experience + (spell.damage || 5)
      }));
      setCastingSpell(null);
    }, 2500);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Grimoire des sorts" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30, rotateX: -10 }}
        animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1b1133] via-[#0a0613] to-[#0e0822] border-2 border-purple-500/40 shadow-[0_0_120px_rgba(168,85,247,0.3)] overflow-hidden font-sans"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-950 via-indigo-950 to-purple-950 border-b border-purple-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-2xl shadow-xl shadow-purple-500/40 border border-purple-300/50"
            >
              <Wand2 className="w-6 h-6 text-amber-300" />
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-purple-100 font-serif tracking-wide">
                Grimoire des Invocations Arcanes
              </h2>
              <p className="text-xs text-purple-300/80">
                Récitez les incantations ancestrales et façonnez les énergies primordiales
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

        {/* Spells Grid or Casting Animation */}
        <div className="flex-1 overflow-y-auto p-6">
          {showIncantation && castingSpell ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full space-y-6"
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 360],
                  boxShadow: [
                    '0 0 40px rgba(168, 85, 247, 0.5)',
                    '0 0 80px rgba(168, 85, 247, 1)',
                    '0 0 40px rgba(168, 85, 247, 0.5)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-600 via-indigo-600 to-fuchsia-600 flex items-center justify-center"
              >
                {ELEMENTAL_ICONS[castingSpell.elementalAffinity]}
              </motion.div>
              <div className="text-center">
                <h3 className="text-3xl font-bold text-amber-300 font-serif mb-3">
                  {castingSpell.name}
                </h3>
                <p className="text-2xl text-purple-200 font-serif italic tracking-wide">
                  « {castingSpell.incantation} »
                </p>
              </div>
              <div className="w-64 h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: ['0%', '100%'] }}
                  transition={{ duration: 2.5, ease: 'linear' }}
                  className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500"
                />
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {knownSpells.map(spell => (
                <motion.div
                  key={spell.id}
                  whileHover={{ scale: 1.02 }}
                  className={`relative p-5 rounded-2xl border-2 bg-gradient-to-br ${RANK_COLORS[spell.rank]} shadow-xl ${
                    !spell.unlocked ? 'opacity-50 grayscale' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
                        {ELEMENTAL_ICONS[spell.elementalAffinity]}
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-widest opacity-80 font-bold">
                          {spell.rank}
                        </div>
                        <h3 className="text-lg font-bold font-serif">
                          {spell.name}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-xs px-2 py-1 bg-slate-900/60 rounded-lg border border-slate-700/50">
                      <Sparkles className="w-3 h-3 text-purple-400" />
                      <span>{spell.manaCost}</span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed opacity-90 font-sans mb-3">
                    {spell.description}
                  </p>

                  <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-700/50 mb-3">
                    <p className="text-xs font-sans italic opacity-80">
                      <span className="font-bold opacity-100">Incantation :</span> « {spell.incantation} »
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold opacity-80 font-sans">
                      {spell.effect}
                    </span>
                    <button
                      onClick={() => handleCastSpell(spell)}
                      disabled={!spell.unlocked || character.mana < spell.manaCost}
                      className={`min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold font-sans transition ${
                        !spell.unlocked
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : character.mana < spell.manaCost
                          ? 'bg-rose-900/50 text-rose-300 cursor-not-allowed'
                          : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-500/30'
                      }`}
                    >
                      {!spell.unlocked ? '🔒 Verrouillé' : character.mana < spell.manaCost ? 'Éther insuffisant' : 'Lancer'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};