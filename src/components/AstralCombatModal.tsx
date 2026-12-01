import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Zap, Flame, Snowflake, Sun, Moon, Sparkles, Wind } from 'lucide-react';
import { AstralEntity, Character, GrimoireSpell } from '../data/rpgSystem';
import { audioManager } from '../utils/audio';
import confetti from 'canvas-confetti';

interface AstralCombatModalProps {
  isOpen: boolean;
  onClose: () => void;
  entity: AstralEntity | null;
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
  onVictory: (entity: AstralEntity) => void;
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

export const AstralCombatModal: React.FC<AstralCombatModalProps> = ({
  isOpen,
  onClose,
  entity,
  character,
  setCharacter,
  onVictory,
}) => {
  const [entityState, setEntityState] = React.useState<AstralEntity | null>(entity);
  const [battleLog, setBattleLog] = React.useState<string[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = React.useState(true);
  const [battleEnded, setBattleEnded] = React.useState(false);
  const [showAttackAnimation, setShowAttackAnimation] = React.useState<'player' | 'enemy' | null>(null);

  React.useEffect(() => {
    if (entity) {
      setEntityState({ ...entity, currentHealth: entity.maxHealth });
      setBattleLog([`Une entité ${entity.nature} apparaît ! ${entity.title} vous défie.`]);
      setIsPlayerTurn(true);
      setBattleEnded(false);
    }
  }, [entity]);

  if (!isOpen || !entityState) return null;

  const handlePlayerAttack = (spell: GrimoireSpell) => {
    if (!isPlayerTurn || battleEnded || !entityState) return;
    if (character.mana < spell.manaCost) {
      audioManager.playSpellCast();
      setBattleLog(prev => [...prev, `Pas assez d'éther pour lancer ${spell.name} !`]);
      return;
    }

    setShowAttackAnimation('player');
    audioManager.playSpellCast();

    // Calculate damage with elemental effectiveness and stats
    let damage = spell.damage || 10;
    let effectiveness = 'normal';

    if (entityState.weaknesses.includes(spell.elementalAffinity)) {
      damage = Math.floor(damage * 1.5);
      effectiveness = 'critique';
    } else if (entityState.resistances.includes(spell.elementalAffinity)) {
      damage = Math.floor(damage * 0.6);
      effectiveness = 'résisté';
    }

    damage = Math.max(1, damage - entityState.defensePower + character.stats.magie / 3);

    setTimeout(() => {
      setEntityState(prev => {
        if (!prev) return prev;
        const newHealth = Math.max(0, prev.currentHealth - damage);
        if (newHealth === 0) {
          setBattleEnded(true);
          audioManager.playSuccessFanfare();
          handleVictory(prev);
          return { ...prev, currentHealth: newHealth };
        }
        return { ...prev, currentHealth: newHealth };
      });

      setBattleLog(prev => [
        ...prev,
        `${effectiveness === 'critique' ? '⚡' : effectiveness === 'résisté' ? '🛡️' : '✨'} ${spell.name} ! ${effectiveness === 'critique' ? 'Coup critique ! ' : ''}Inflige ${Math.floor(damage)} dégâts.`
      ]);
      setShowAttackAnimation(null);
      setIsPlayerTurn(false);

      // Enemy turn
      setTimeout(() => {
        if (!battleEnded) {
          enemyAttack();
        }
      }, 1500);
    }, 600);

    setCharacter(prev => ({ ...prev, mana: prev.mana - spell.manaCost }));
  };

  const enemyAttack = () => {
    if (!entityState || battleEnded) return;

    setShowAttackAnimation('enemy');
    audioManager.playBubble();

    const damage = Math.max(1, entityState.attackPower - character.stats.sagesse / 4);

    setTimeout(() => {
      setCharacter(prev => ({
        ...prev,
        health: Math.max(0, prev.health - Math.floor(damage))
      }));

      setBattleLog(prev => [
        ...prev,
        `💀 ${entityState.name} attaque ! Vous subissez ${Math.floor(damage)} dégâts.`
      ]);
      setShowAttackAnimation(null);

      if (character.health - damage <= 0) {
        setBattleEnded(true);
        audioManager.playSpellCast();
        setBattleLog(prev => [...prev, '☠️ Vous avez été vaincu... La lumière s\'estompe.']);
      } else {
        setIsPlayerTurn(true);
      }
    }, 600);
  };

  const handleVictory = (defeatedEntity: AstralEntity) => {
    const xpGained = defeatedEntity.rewards.xp;
    const goldGained = defeatedEntity.rewards.goldSouls || 0;

    confetti({
        disableForReducedMotion: true,
      particleCount: 120,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#fbbf24', '#a855f7', '#38bdf8', '#f472b6']
    });

    setCharacter(prev => ({
      ...prev,
      experience: prev.experience + xpGained,
      goldSouls: prev.goldSouls + goldGained
    }));

    onVictory(defeatedEntity);

    setTimeout(() => {
      onClose();
    }, 3000);
  };

  const entityHpPercent = (entityState.currentHealth / entityState.maxHealth) * 100;
  const playerHpPercent = (character.health / character.maxHealth) * 100;

  return (
    <div role="dialog" aria-modal="true" aria-label="Combat astral" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-5xl h-[90vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#1a0d2e] via-[#0a0613] to-[#1a0613] border-2 border-rose-500/40 shadow-[0_0_120px_rgba(244,63,94,0.2)] overflow-hidden"
      >
        {/* Battle Header */}
        <div className="flex items-center justify-between px-6 py-3 bg-gradient-to-r from-rose-950 via-purple-950 to-slate-950 border-b border-rose-500/30">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, -5, 5, 0], scale: battleEnded ? 0 : 1 }}
              transition={{ duration: 0.5 }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-purple-700 flex items-center justify-center text-2xl shadow-xl border border-rose-300/50"
            >
              {entityState.icon}
            </motion.div>
            <div>
              <h2 className="text-xl font-bold text-rose-100 font-serif tracking-wide">
                {entityState.name}
              </h2>
              <p className="text-xs text-rose-300/80 font-sans italic">
                {entityState.title} • Nature {entityState.nature}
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

        {/* Battle Arena */}
        <div className="flex-1 relative bg-[radial-gradient(circle_at_50%_50%,rgba(244,63,94,0.1),transparent_70%)] overflow-hidden flex flex-col">
          {/* Combatants */}
          <div className="flex items-center justify-between px-8 py-6">
            {/* Player */}
            <div className="flex flex-col items-center space-y-2">
              <motion.div
                animate={
                  showAttackAnimation === 'enemy'
                    ? { x: [0, 10, -10, 10, 0], scale: [1, 1.05, 1] }
                    : { y: [0, -5, 0] }
                }
                transition={{ duration: 0.5 }}
                className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-800 flex items-center justify-center text-5xl shadow-2xl shadow-amber-500/30 border-2 border-amber-300/60"
              >
                👤
              </motion.div>
              <div className="text-amber-300 font-bold font-serif text-sm">{character.name}</div>
              <div className="w-32 bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800 p-px">
                <motion.div
                  animate={{ width: `${playerHpPercent}%` }}
                  className="h-full bg-gradient-to-r from-rose-500 to-rose-400"
                />
              </div>
              <div className="text-[10px] text-slate-300">{Math.max(0, Math.round(character.health))}/{character.maxHealth}</div>
            </div>

            {/* VS */}
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-4xl font-black text-rose-500/40 font-serif"
            >
              VS
            </motion.div>

            {/* Enemy */}
            <div className="flex flex-col items-center space-y-2">
              <motion.div
                animate={
                  showAttackAnimation === 'player'
                    ? { x: [0, -15, 15, -15, 0], scale: [1, 0.9, 1], filter: ['brightness(1)', 'brightness(1.5)', 'brightness(1)'] }
                    : { y: [0, -8, 0] }
                }
                transition={{ duration: 0.6 }}
                className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-700 to-slate-900 flex items-center justify-center text-5xl shadow-2xl shadow-purple-500/30 border-2 border-purple-400/60"
              >
                {entityState.icon}
              </motion.div>
              <div className="text-purple-300 font-bold font-serif text-sm">{entityState.name}</div>
              <div className="w-32 bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800 p-px">
                <motion.div
                  animate={{ width: `${entityHpPercent}%` }}
                  className="h-full bg-gradient-to-r from-rose-700 via-purple-500 to-fuchsia-400"
                />
              </div>
              <div className="text-[10px] text-slate-300">{Math.max(0, Math.round(entityState.currentHealth))}/{entityState.maxHealth}</div>
            </div>
          </div>

          {/* Status Effects Info */}
          <div className="flex justify-center space-x-4 px-8 py-2">
            <div className="text-[10px] flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300 font-sans">Faiblesses : </span>
              <div className="flex space-x-1">
                {entityState.weaknesses.map(w => (
                  <span key={w} className="w-5 h-5 flex items-center justify-center rounded bg-white/5">
                    {ELEMENTAL_ICONS[w]}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-[10px] flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30">
              <Shield className="w-3 h-3 text-rose-400" />
              <span className="text-rose-300 font-sans">Résistances : </span>
              <div className="flex space-x-1">
                {entityState.resistances.map(r => (
                  <span key={r} className="w-5 h-5 flex items-center justify-center rounded bg-white/5">
                    {ELEMENTAL_ICONS[r]}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Battle Log */}
          <div className="flex-1 mx-8 mb-4 rounded-xl bg-slate-950/60 border border-slate-800 p-3 overflow-y-auto max-h-24">
            <div className="space-y-1 text-[11px] font-sans">
              <AnimatePresence>
                {battleLog.slice(-5).map((log, idx) => (
                  <motion.div
                    key={`${log}-${idx}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${
                      log.includes('Coup critique') ? 'text-emerald-300 font-bold' :
                      log.includes('résisté') ? 'text-rose-300' :
                      log.includes('⚡') ? 'text-amber-300' :
                      'text-slate-300'
                    }`}
                  >
                    {log}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Spells / Action Bar */}
          {!battleEnded && (
            <div className="px-6 pb-4">
              <div className="flex items-center justify-center space-x-2 flex-wrap gap-2">
                <span className="text-[10px] uppercase tracking-widest font-bold text-purple-300 mr-2">
                  {isPlayerTurn ? 'À VOTRE TOUR :' : 'L\'entité prépare son attaque...'}
                </span>
                {character.knownSpells.filter(s => s.unlocked).map(spell => (
                  <button
                    key={spell.id}
                    onClick={() => handlePlayerAttack(spell)}
                    disabled={!isPlayerTurn || character.mana < spell.manaCost}
                    className={`flex items-center space-x-2 min-h-11 px-3 py-2 rounded-xl text-xs font-bold font-sans transition ${
                      !isPlayerTurn || character.mana < spell.manaCost
                        ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                        : 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white hover:from-purple-600 hover:to-indigo-600 border border-purple-400/40 shadow-md shadow-purple-500/30'
                    }`}
                  >
                    {ELEMENTAL_ICONS[spell.elementalAffinity]}
                    <span>{spell.name}</span>
                    <span className="text-[9px] opacity-70">({spell.manaCost} éther)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {battleEnded && (
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center"
              >
                <div className="text-6xl mb-4">🏆</div>
                <h3 className="text-3xl font-bold text-amber-300 font-serif mb-2">
                  VICTOIRE !
                </h3>
                <p className="text-emerald-300 font-sans">
                  +{entityState.rewards.xp} sagesse • +{entityState.rewards.goldSouls || 0} âmes d'or
                </p>
              </motion.div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};